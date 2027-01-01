import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.model';
import { Application } from '../models/Application.model';
import { Job } from '../models/Job.model';
import { ApiResponse, getPaginationParams, buildPaginationMeta } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth.middleware';
import { deleteFromCloudinary, isCloudinaryConfigured } from '../config/cloudinary';

export const getProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const user = await User.findById(req.user._id)
      .populate('employer')
      .lean();

    if (!user) throw ApiError.notFound('User not found');

    const userObj = user as any;
    delete userObj.password;
    delete userObj.refreshTokens;

    ApiResponse.success(res, { user: userObj });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const allowedFields = [
      'firstName', 'lastName', 'phone', 'location', 'headline', 'bio',
      'skills', 'experience', 'education', 'certifications', 'languages',
      'portfolio', 'linkedIn', 'github', 'jobPreferences', 'preferences',
    ];

    const updates: any = {};
    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    // Find the user first to calculate profile completeness
    const userDoc = await User.findById(req.user._id);
    if (!userDoc) throw ApiError.notFound('User not found');

    // Apply updates
    Object.assign(userDoc, updates);
    
    // Calculate profile completeness
    userDoc.profileCompleteness = userDoc.calculateProfileCompleteness();
    
    // Save the updated user
    await userDoc.save();

    // Convert to plain object and remove sensitive fields
    const userObj: any = userDoc.toObject();
    delete userObj.password;
    delete userObj.refreshTokens;

    ApiResponse.success(res, { user: userObj }, 'Profile updated successfully');
  } catch (error) {
    next(error);
  }
};

export const uploadProfileImage = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();
    if (!req.file) throw ApiError.badRequest('No image uploaded');

    const file = req.file as any;

    // Delete old profile image if using Cloudinary
    if (isCloudinaryConfigured && req.user.profileImagePublicId) {
      await deleteFromCloudinary(req.user.profileImagePublicId);
    }

    // Determine the file path/URL based on storage type
    let profileImageUrl: string;
    
    if (isCloudinaryConfigured) {
      profileImageUrl = file.path; // Cloudinary URL
    } else {
      // For local storage, use the filename only (served via /uploads route)
      profileImageUrl = `http://localhost:${process.env.PORT || 5001}/uploads/${file.filename}`;
    }
    
    const publicId = isCloudinaryConfigured ? file.filename : undefined;

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        profileImage: profileImageUrl,
        ...(publicId && { profileImagePublicId: publicId }),
      },
      { new: true }
    ).select('-password -refreshTokens');

    if (!user) throw ApiError.notFound('User not found');

    ApiResponse.success(res, { 
      profileImage: profileImageUrl,
      user 
    }, 'Profile image updated');
  } catch (error) {
    next(error);
  }
};

export const getUserPublicProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = await User.findById(req.params.id)
      .select('firstName lastName profileImage headline bio skills experience education certifications languages portfolio linkedIn github location profileCompleteness createdAt')
      .lean();

    if (!user) throw ApiError.notFound('User not found');

    ApiResponse.success(res, { user });
  } catch (error) {
    next(error);
  }
};

export const getDashboardStats = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const [
      totalApplications,
      pendingApplications,
      interviewApplications,
      rejectedApplications,
      profileCompleteness,
    ] = await Promise.all([
      Application.countDocuments({ applicant: req.user._id }),
      Application.countDocuments({ applicant: req.user._id, status: 'pending' }),
      Application.countDocuments({
        applicant: req.user._id,
        status: { $in: ['shortlisted', 'interview'] },
      }),
      Application.countDocuments({ applicant: req.user._id, status: 'rejected' }),
      User.findById(req.user._id).select('profileCompleteness'),
    ]);

    const recentApplications = await Application.find({ applicant: req.user._id })
      .sort({ appliedAt: -1 })
      .limit(5)
      .populate('job', 'title location')
      .populate({ path: 'job', populate: { path: 'employer', select: 'companyName logo' } })
      .lean();

    ApiResponse.success(res, {
      stats: {
        totalApplications,
        pendingApplications,
        interviewApplications,
        rejectedApplications,
        profileCompleteness: profileCompleteness?.profileCompleteness || 0,
      },
      recentApplications,
    });
  } catch (error) {
    next(error);
  }
};

export const addSkill = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const { name, level, yearsOfExperience } = req.body;

    const skillExists = req.user.skills?.some(
      (s) => s.name.toLowerCase() === name.toLowerCase()
    );
    if (skillExists) throw ApiError.conflict('Skill already added');

    const user = await User.findByIdAndUpdate(
      req.user._id,
      {
        $push: {
          skills: { name, level: level || 'intermediate', yearsOfExperience },
        },
      },
      { new: true }
    );

    ApiResponse.success(res, { skills: user?.skills }, 'Skill added');
  } catch (error) {
    next(error);
  }
};

export const removeSkill = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { $pull: { skills: { name: req.params.skillName } } },
      { new: true }
    );

    ApiResponse.success(res, { skills: user?.skills }, 'Skill removed');
  } catch (error) {
    next(error);
  }
};

export const searchCandidates = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();
    if (!['employer', 'admin'].includes(req.user.role)) {
      throw ApiError.forbidden('Only employers can search candidates');
    }

    const { page, limit, skip } = getPaginationParams(req.query);
    const { search, skills, location, minExperience } = req.query;

    // Query all jobseekers who are not banned (isActive may be undefined for some users)
    const filter: any = { role: 'jobseeker', isBanned: { $ne: true } };

    if (search) {
      // Escape special regex characters for safe searching
      const escapedSearch = (search as string).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { firstName: { $regex: escapedSearch, $options: 'i' } },
        { lastName: { $regex: escapedSearch, $options: 'i' } },
        { headline: { $regex: escapedSearch, $options: 'i' } },
        { bio: { $regex: escapedSearch, $options: 'i' } },
        { 'skills.name': { $regex: escapedSearch, $options: 'i' } },
      ];
    }

    if (skills) {
      const skillList = (skills as string).split(',').map(s => s.trim());
      filter['skills.name'] = { $in: skillList.map((s) => new RegExp(s, 'i')) };
    }

    if (location) {
      filter['location.city'] = { $regex: location, $options: 'i' };
    }

    // Filter by minimum years of experience
    if (minExperience) {
      const minYears = parseInt(minExperience as string);
      if (!isNaN(minYears)) {
        // This requires calculating total experience years
        // For simplicity, we'll filter in memory or use aggregation
        // For now, we'll skip this filter and add it as a TODO
      }
    }

    // Fetch all candidates first
    const [users, total] = await Promise.all([
      User.find(filter)
        .select('firstName lastName profileImage headline bio skills experience education location createdAt profileCompleteness')
        .lean(),
      User.countDocuments(filter),
    ]);

    // Compute match scores if the user is an employer
    let rankedUsers = users;
    if (req.user.role === 'employer' && req.user.employer) {
      // Fetch employer's active jobs with required skills
      const employerJobs = await Job.find({
        employer: req.user.employer,
        status: 'active',
        $or: [
          { applicationDeadline: { $exists: false } },
          { applicationDeadline: null },
          { applicationDeadline: { $gte: new Date() } }
        ]
      })
        .select('title requiredSkills')
        .lean();

      if (employerJobs.length > 0) {
        // Compute match scores for each candidate
        rankedUsers = users.map((candidate: any) => {
          const candidateSkills = (candidate.skills || []).map((s: any) => 
            s.name.toLowerCase().trim()
          );

          let bestMatchScore = 0;
          let bestJobTitle = '';
          let bestMatchedSkills: string[] = [];

          // Find best match across all employer's active jobs
          employerJobs.forEach((job) => {
            const jobRequiredSkills = (job.requiredSkills || [])
              .filter((s: any) => s.isRequired)
              .map((s: any) => s.name.toLowerCase().trim());

            if (jobRequiredSkills.length === 0) return;

            const matchedSkills = jobRequiredSkills.filter((reqSkill) =>
              candidateSkills.includes(reqSkill)
            );

            const matchPercentage = Math.round(
              (matchedSkills.length / jobRequiredSkills.length) * 100
            );

            if (matchPercentage > bestMatchScore) {
              bestMatchScore = matchPercentage;
              bestJobTitle = job.title;
              bestMatchedSkills = matchedSkills;
            }
          });

          return {
            ...candidate,
            matchScore: bestMatchScore,
            matchedJobTitle: bestJobTitle,
            matchedSkillCount: bestMatchedSkills.length,
          };
        });

        // Sort by match score (desc), then matched skill count (desc), then profile completeness (desc)
        rankedUsers.sort((a: any, b: any) => {
          if (b.matchScore !== a.matchScore) return b.matchScore - a.matchScore;
          if (b.matchedSkillCount !== a.matchedSkillCount) return b.matchedSkillCount - a.matchedSkillCount;
          return (b.profileCompleteness || 0) - (a.profileCompleteness || 0);
        });
      }
    }

    // Apply pagination after ranking
    const paginatedUsers = rankedUsers.slice(skip, skip + limit);

    ApiResponse.paginated(res, paginatedUsers, buildPaginationMeta(total, page, limit));
  } catch (error) {
    next(error);
  }
};
