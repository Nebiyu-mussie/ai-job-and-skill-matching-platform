import { Request, Response, NextFunction } from 'express';
import { User } from '../models/User.model';
import { Employer } from '../models/Employer.model';
import { Job } from '../models/Job.model';
import { Application } from '../models/Application.model';
import { AuditLog } from '../models/AuditLog.model';
import { Skill } from '../models/Skill.model';
import { ApiResponse, getPaginationParams, buildPaginationMeta } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth.middleware';
import { notificationService } from '../services/notification.service';

export const getAllUsers = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { page, limit, skip } = getPaginationParams(req.query);
    const { search, role, isActive, isBanned } = req.query;

    const filter: any = {};
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
      ];
    }
    if (role) filter.role = role;
    if (isActive !== undefined) filter.isActive = isActive === 'true';
    if (isBanned !== undefined) filter.isBanned = isBanned === 'true';

    const [users, total] = await Promise.all([
      User.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select('-password -refreshTokens')
        .lean(),
      User.countDocuments(filter),
    ]);

    ApiResponse.paginated(res, users, buildPaginationMeta(total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const banUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { reason } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: true, banReason: reason, refreshTokens: [] },
      { new: true }
    ).select('-password -refreshTokens');

    if (!user) throw ApiError.notFound('User not found');

    await notificationService.create({
      recipientId: user._id.toString(),
      type: 'system',
      title: 'Account Suspended',
      message: `Your account has been suspended. Reason: ${reason}`,
      link: user.role === 'employer' ? '/employer/profile' : '/dashboard/profile',
      channel: 'email',
    });

    ApiResponse.success(res, { user }, 'User banned');
  } catch (error) {
    next(error);
  }
};

export const unbanUser = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { isBanned: false, banReason: undefined },
      { new: true }
    ).select('-password -refreshTokens');

    if (!user) throw ApiError.notFound('User not found');

    ApiResponse.success(res, { user }, 'User unbanned');
  } catch (error) {
    next(error);
  }
};

export const verifyEmployer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const employer = await Employer.findByIdAndUpdate(
      req.params.id,
      {
        isVerified: true,
        verificationStatus: 'verified',
        verifiedAt: new Date(),
        verifiedBy: req.user._id,
        rejectionReason: undefined,
        jobPostLimit: 10,
      },
      { new: true }
    );

    if (!employer) throw ApiError.notFound('Employer not found');

    await notificationService.create({
      recipientId: employer.user.toString(),
      type: 'employer_verified',
      title: 'Company Verified! 🎉',
      message: `${employer.companyName} has been verified. You can now post unlimited jobs.`,
      link: '/employer/dashboard',
      priority: 'high',
    });

    ApiResponse.success(res, { employer }, 'Employer verified');
  } catch (error) {
    next(error);
  }
};

export const rejectEmployer = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { reason } = req.body;
    const employer = await Employer.findByIdAndUpdate(
      req.params.id,
      { 
        isVerified: false,
        verificationStatus: 'rejected',
        rejectionReason: reason || 'Verification requirements not met',
      },
      { new: true }
    );

    if (!employer) throw ApiError.notFound('Employer not found');

    await notificationService.create({
      recipientId: employer.user.toString(),
      type: 'system',
      title: 'Verification Request Update',
      message: `Your verification request was not approved. Reason: ${reason || 'Verification requirements not met'}`,
      link: '/employer/profile',
      priority: 'high',
    });

    ApiResponse.success(res, null, 'Employer verification rejected');
  } catch (error) {
    next(error);
  }
};

export const getAuditLogs = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { page, limit, skip } = getPaginationParams(req.query);
    const { action, resource, level, userId } = req.query;

    const filter: any = {};
    if (action) filter.action = action;
    if (resource) filter.resource = resource;
    if (level) filter.level = level;
    if (userId) filter.user = userId;

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'firstName lastName email role')
        .lean(),
      AuditLog.countDocuments(filter),
    ]);

    ApiResponse.paginated(res, logs, buildPaginationMeta(total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const manageSkills = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { action } = req.body;

    if (action === 'create') {
      const { name, category } = req.body.skill || req.body;
      if (!name || !category) {
        throw ApiError.badRequest('Skill name and category are required');
      }
      
      const skill = await Skill.create({
        name: name.trim(),
        category: category.trim(),
        slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        isActive: true,
        aliases: [],
        demandScore: 0,
        jobCount: 0,
        userCount: 0,
      });
      
      ApiResponse.created(res, { skill }, 'Skill created');
      return;
    } else if (action === 'update') {
      const { skillId, updates } = req.body;
      if (!skillId) {
        throw ApiError.badRequest('Skill ID is required');
      }
      
      const skill = await Skill.findByIdAndUpdate(skillId, updates, { new: true });
      if (!skill) {
        throw ApiError.notFound('Skill not found');
      }
      
      ApiResponse.success(res, { skill }, 'Skill updated');
      return;
    } else if (action === 'delete') {
      const { skillId } = req.body;
      if (!skillId) {
        throw ApiError.badRequest('Skill ID is required');
      }
      
      const skill = await Skill.findByIdAndUpdate(skillId, { isActive: false }, { new: true });
      if (!skill) {
        throw ApiError.notFound('Skill not found');
      }
      
      ApiResponse.success(res, { skill }, 'Skill deactivated');
      return;
    }

    throw ApiError.badRequest('Invalid action');
  } catch (error) {
    next(error);
  }
};

export const getSkills = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    // Auto-seed with 20 diverse Ethiopian-market skills if collection has ≤1 document
    const skillCount = await Skill.countDocuments();
    if (skillCount <= 1) {
      const seedSkills = [
        { name: 'JavaScript', category: 'Technology & IT' },
        { name: 'Python', category: 'Technology & IT' },
        { name: 'React', category: 'Technology & IT' },
        { name: 'Node.js', category: 'Technology & IT' },
        { name: 'Data Analysis', category: 'Technology & IT' },
        { name: 'Financial Modeling', category: 'Finance & Accounting' },
        { name: 'Accounting', category: 'Finance & Accounting' },
        { name: 'Project Management', category: 'Management & Consulting' },
        { name: 'Digital Marketing', category: 'Marketing & Sales' },
        { name: 'Supply Chain Management', category: 'Operations & Logistics' },
        { name: 'Human Resources', category: 'Human Resources' },
        { name: 'Civil Engineering', category: 'Engineering' },
        { name: 'Electrical Engineering', category: 'Engineering' },
        { name: 'Healthcare & Nursing', category: 'Healthcare & Medical' },
        { name: 'Customer Service', category: 'Customer Service & Support' },
        { name: 'Business Communication', category: 'Business & Administration' },
        { name: 'Leadership', category: 'Management & Consulting' },
        { name: 'Microsoft Excel', category: 'Technology & IT' },
        { name: 'Sales Strategy', category: 'Marketing & Sales' },
        { name: 'Legal Compliance', category: 'Legal & Compliance' },
      ];

      await Skill.insertMany(
        seedSkills.map((skill) => ({
          ...skill,
          slug: skill.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
          isActive: true,
          aliases: [],
          demandScore: 0,
          jobCount: 0,
          userCount: 0,
        })),
        { ordered: false }
      ).catch(() => {
        // Ignore duplicate key errors during seeding
      });
    }

    const { page, limit, skip } = getPaginationParams(req.query);
    const { search, category, isActive } = req.query;

    const filter: any = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } },
      ];
    }
    if (category) filter.category = category;
    if (isActive !== undefined) filter.isActive = isActive === 'true';

    const [skills, total] = await Promise.all([
      Skill.find(filter)
        .sort({ name: 1 })
        .skip(skip)
        .limit(limit)
        .select('name slug category isActive demandScore jobCount userCount createdAt')
        .lean(),
      Skill.countDocuments(filter),
    ]);

    ApiResponse.paginated(res, skills, buildPaginationMeta(total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const getPendingVerifications = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { page, limit, skip } = getPaginationParams(req.query);

    const [employers, total] = await Promise.all([
      Employer.find({ isVerified: false, isActive: true })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('user', 'firstName lastName email createdAt')
        .lean(),
      Employer.countDocuments({ isVerified: false, isActive: true }),
    ]);

    ApiResponse.paginated(res, employers, buildPaginationMeta(total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const getAdminJobs = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    const { page, limit, skip } = getPaginationParams(req.query);
    const { search, status, jobType } = req.query;

    const filter: any = {};
    
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { 'location.city': { $regex: search, $options: 'i' } },
      ];
    }
    if (status) filter.status = status;
    if (jobType) filter.jobType = jobType;

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('employer', 'companyName logo')
        .lean(),
      Job.countDocuments(filter),
    ]);

    ApiResponse.paginated(res, jobs, buildPaginationMeta(total, page, limit));
  } catch (error) {
    next(error);
  }
};

export const deleteJob = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'admin') throw ApiError.forbidden();

    await Job.findByIdAndDelete(req.params.id);
    ApiResponse.success(res, null, 'Job deleted by admin');
  } catch (error) {
    next(error);
  }
};
