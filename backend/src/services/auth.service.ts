import crypto from 'crypto';
import { User, IUser } from '../models/User.model';
import { Employer } from '../models/Employer.model';
import { ApiError } from '../utils/ApiError';
import { signAccessToken, signRefreshToken, verifyRefreshToken } from '../utils/jwt';
import { emailService } from '../utils/email';
import { logger } from '../utils/logger';

export interface RegisterDTO {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: 'jobseeker' | 'employer';
  phone?: string;
  companyName?: string;
  industry?: string;
  city?: string;
  device?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
  device?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

class AuthService {
  async register(data: RegisterDTO): Promise<IUser> {
    const existingUser = await User.findOne({ email: data.email.toLowerCase() });
    
    // If user exists and is already verified, block registration
    if (existingUser && existingUser.isEmailVerified) {
      throw ApiError.conflict('An account with this email already exists');
    }

    let user: IUser;
    let employerId: any = null;
    let isReRegistration = false;

    // If user exists but is NOT verified, allow re-registration
    if (existingUser && !existingUser.isEmailVerified) {
      console.log('🔄 Re-registration for unverified email:', existingUser.email);
      isReRegistration = true;
      
      // Update existing user with new registration data
      existingUser.firstName = data.firstName;
      existingUser.lastName = data.lastName;
      existingUser.password = data.password; // Will be hashed by pre-save hook
      existingUser.role = data.role || 'jobseeker';
      existingUser.phone = data.phone;
      existingUser.location = data.city ? { city: data.city, country: 'Ethiopia' } : existingUser.location;
      
      user = existingUser;
    } else {
      // Create new user
      user = await User.create({
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email.toLowerCase(),
        password: data.password,
        role: data.role || 'jobseeker',
        phone: data.phone,
        location: data.city ? { city: data.city, country: 'Ethiopia' } : undefined,
        isEmailVerified: false, // Start as unverified
      });
    }

    // Create or update employer profile if role is employer
    if (data.role === 'employer' && data.companyName) {
      if (user.employer) {
        // Update existing employer profile
        const existingEmployer = await Employer.findById(user.employer);
        if (existingEmployer) {
          existingEmployer.companyName = data.companyName;
          existingEmployer.industry = data.industry || 'Technology';
          existingEmployer.location = { city: data.city || 'Addis Ababa', country: 'Ethiopia' };
          existingEmployer.contactEmail = data.email;
          await existingEmployer.save();
          employerId = existingEmployer._id;
        }
      } else {
        // Create new employer profile
        const employer = await Employer.create({
          user: user._id,
          companyName: data.companyName,
          industry: data.industry || 'Technology',
          location: { city: data.city || 'Addis Ababa', country: 'Ethiopia' },
          contactEmail: data.email,
        });
        employerId = employer._id;
        user.employer = employer._id;
      }
    }

    // Generate and save fresh OTP
    const otp = user.generateOTP();
    await user.save({ validateBeforeSave: false });

    // Send OTP email - throw error if it fails
    try {
      await emailService.sendOTP(user.firstName, user.email, otp);
      console.log('✅ OTP email sent successfully to:', user.email);
    } catch (emailError: any) {
      console.error('❌ Failed to send OTP email:', emailError);
      console.log('🔢 OTP Code for debugging:', otp);
      
      // DATABASE ROLLBACK: Only delete if this was a NEW registration (not re-registration)
      if (!isReRegistration) {
        console.log('🗑️  Rolling back database: deleting user and employer profile...');
        
        // Delete employer profile if it was created
        if (employerId) {
          await Employer.findByIdAndDelete(employerId);
          console.log('   ✅ Employer profile deleted');
        }
        
        // Delete the user account
        await User.findByIdAndDelete(user._id);
        console.log('   ✅ User account deleted');
        
        console.log('✅ Database rollback complete - user can retry registration');
      } else {
        console.log('⚠️  Email failed but keeping unverified user (re-registration attempt)');
      }
      
      throw ApiError.internal('Failed to send verification email. Please try again.');
    }

    return user;
  }

  async verifyOTP(email: string, otp: string): Promise<{ user: IUser; tokens: AuthTokens }> {
    const user = await User.findOne({ email: email.toLowerCase() });

    if (!user) {
      throw ApiError.unauthorized('Invalid email');
    }

    if (!user.otpCode || !user.otpExpiresAt) {
      throw ApiError.badRequest('No OTP found. Please request a new one.');
    }

    if (user.otpExpiresAt < new Date()) {
      throw ApiError.badRequest('OTP has expired. Please request a new one.');
    }

    if (user.otpCode !== otp) {
      throw ApiError.unauthorized('Invalid OTP code');
    }

    // OTP is valid - verify the account
    user.isEmailVerified = true;
    user.otpCode = undefined;
    user.otpExpiresAt = undefined;
    await user.save({ validateBeforeSave: false });

    // Generate tokens
    const tokens = this.generateTokens(user);
    await this.saveRefreshToken(user, tokens.refreshToken);

    // Populate employer if exists
    await user.populate('employer');

    return { user, tokens };
  }

  async login(data: LoginDTO): Promise<{ user: IUser; tokens: AuthTokens }> {
    const user = await User.findOne({ email: data.email.toLowerCase() })
      .select('+password')
      .populate('employer');

    if (!user || !(await user.comparePassword(data.password))) {
      throw ApiError.unauthorized('Invalid email or password');
    }

    // Block unverified users from logging in
    if (!user.isEmailVerified) {
      throw ApiError.forbidden('Please verify your email before signing in. Check your inbox for the verification code.');
    }

    if (!user.isActive) {
      throw ApiError.unauthorized('Your account has been deactivated');
    }

    if (user.isBanned) {
      throw ApiError.forbidden(`Account banned: ${user.banReason || 'Policy violation'}`);
    }

    // Update login stats
    user.lastLogin = new Date();
    user.loginCount += 1;
    await user.save({ validateBeforeSave: false });

    const tokens = this.generateTokens(user);
    await this.saveRefreshToken(user, tokens.refreshToken, data.device);

    return { user, tokens };
  }

  async refreshToken(token: string): Promise<AuthTokens> {
    try {
      const decoded = verifyRefreshToken(token);
      const user = await User.findById(decoded.id);

      if (!user) throw ApiError.unauthorized('Invalid refresh token');

      const tokenEntry = user.refreshTokens.find((t) => t.token === token);
      if (!tokenEntry) throw ApiError.unauthorized('Refresh token not found');

      if (tokenEntry.expiresAt < new Date()) {
        // Remove expired token
        user.refreshTokens = user.refreshTokens.filter((t) => t.token !== token);
        await user.save({ validateBeforeSave: false });
        throw ApiError.unauthorized('Refresh token expired');
      }

      // Rotate refresh token
      user.refreshTokens = user.refreshTokens.filter((t) => t.token !== token);
      const tokens = this.generateTokens(user);
      await this.saveRefreshToken(user, tokens.refreshToken);

      return tokens;
    } catch (error) {
      if (error instanceof ApiError) throw error;
      throw ApiError.unauthorized('Invalid refresh token');
    }
  }

  async logout(userId: string, refreshToken: string): Promise<void> {
    const user = await User.findById(userId);
    if (user) {
      user.refreshTokens = user.refreshTokens.filter((t) => t.token !== refreshToken);
      await user.save({ validateBeforeSave: false });
    }
  }

  async logoutAll(userId: string): Promise<void> {
    await User.findByIdAndUpdate(userId, { refreshTokens: [] });
  }

  async verifyEmail(token: string): Promise<IUser> {
    const hashedToken = crypto.createHash('sha256').update(token).digest('hex');
    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: Date.now() },
    });

    if (!user) throw ApiError.badRequest('Invalid or expired verification token');

    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save({ validateBeforeSave: false });

    return user;
  }

  async forgotPassword(email: string): Promise<void> {
    console.log('🔍 forgotPassword called for:', email);
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      console.log('⚠️  User not found for email:', email);
      // Don't reveal if user exists
      return;
    }

    console.log('✅ User found:', user.firstName, user.email);
    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    console.log('🔗 Reset URL:', resetUrl);
    console.log('📧 Triggering background email dispatch...');
    
    // CRITICAL: Send email asynchronously in background to prevent request timeout
    // Do NOT await - let HTTP response return immediately
    // Password reset emails should NOT block the request
    emailService.sendPasswordReset(user.firstName, user.email, resetUrl).catch((emailError: any) => {
      // Background email dispatch failed - log fallback link
      console.error('❌ Background SMTP Dispatch Error:', emailError);
      console.log('🔗 Background Fallback Link:', resetUrl);
      console.log('🎫 Reset Token:', resetToken);
      // Token is already saved in database - admin can manually notify user
    });
    
    console.log('✅ forgotPassword completed (email dispatched in background)');
  }

  async resetPassword(token: string, newPassword: string): Promise<IUser> {
    console.log('🔍 resetPassword called');
    console.log('📝 Raw token length:', token?.length);
    
    // Trim and sanitize token
    const cleanToken = token.trim();
    console.log('📝 Cleaned token length:', cleanToken.length);
    
    // Hash the incoming token to match stored hash
    const hashedToken = crypto.createHash('sha256').update(cleanToken).digest('hex');
    console.log('🔐 Hashed token (first 10 chars):', hashedToken.substring(0, 10));
    
    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: Date.now() },
    }).select('+password');

    if (!user) {
      console.log('❌ No user found with valid reset token');
      
      // Check if token exists but expired
      const expiredUser = await User.findOne({
        passwordResetToken: hashedToken,
      });
      
      if (expiredUser) {
        console.log('⏰ Token found but expired. Expiry was:', expiredUser.passwordResetExpires);
        throw ApiError.badRequest('Password reset token has expired. Please request a new one.');
      }
      
      console.log('❌ Token not found in database at all');
      throw ApiError.badRequest('Invalid or expired reset token');
    }

    console.log('✅ User found:', user.email);
    console.log('⏰ Token expires:', user.passwordResetExpires);

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = []; // Invalidate all refresh tokens
    await user.save();

    console.log('✅ Password reset successful for:', user.email);
    return user;
  }

  async changePassword(
    userId: string,
    currentPassword: string,
    newPassword: string
  ): Promise<void> {
    const user = await User.findById(userId).select('+password');
    if (!user) throw ApiError.notFound('User not found');

    if (!(await user.comparePassword(currentPassword))) {
      throw ApiError.unauthorized('Current password is incorrect');
    }

    user.password = newPassword;
    user.refreshTokens = [];
    await user.save();
  }

  private generateTokens(user: IUser): AuthTokens {
    const payload = {
      id: user._id.toString(),
      role: user.role,
      email: user.email,
    };
    return {
      accessToken: signAccessToken(payload),
      refreshToken: signRefreshToken(payload),
    };
  }

  private async saveRefreshToken(
    user: IUser,
    token: string,
    device?: string
  ): Promise<void> {
    // Keep max 5 refresh tokens per user
    if (user.refreshTokens.length >= 5) {
      user.refreshTokens = user.refreshTokens.slice(-4);
    }

    const expiresAt = new Date();
    expiresAt.setDate(
      expiresAt.getDate() + parseInt(process.env.JWT_COOKIE_EXPIRE || '7')
    );

    user.refreshTokens.push({ token, createdAt: new Date(), expiresAt, device });
    await user.save({ validateBeforeSave: false });
  }
}

export const authService = new AuthService();
