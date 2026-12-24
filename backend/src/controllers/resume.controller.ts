import { Response, NextFunction } from 'express';
import { Resume } from '../models/Resume.model';
import { User } from '../models/User.model';
import { ApiResponse } from '../utils/ApiResponse';
import { ApiError } from '../utils/ApiError';
import { AuthRequest } from '../middleware/auth.middleware';
import { aiService } from '../services/ai.service';
import { matchService } from '../services/match.service';
import { notificationService } from '../services/notification.service';
import { deleteFromCloudinary } from '../config/cloudinary';
import { logger } from '../utils/logger';

export const uploadResume = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();
    
    // Check if multer error occurred
    if (!req.file) {
      throw ApiError.badRequest('No file uploaded. Please select a PDF, DOC, or DOCX file.');
    }

    const file = req.file as any;
    const fileType = file.originalname.split('.').pop()?.toLowerCase() as 'pdf' | 'doc' | 'docx';

    // Validate file type
    if (!['pdf', 'doc', 'docx'].includes(fileType)) {
      throw ApiError.badRequest('Invalid file type. Only PDF, DOC, and DOCX files are allowed.');
    }

    // Check max resumes per user (5)
    const resumeCount = await Resume.countDocuments({ user: req.user._id });
    if (resumeCount >= 5) {
      throw ApiError.badRequest('Maximum 5 resumes allowed. Please delete one to upload a new one.');
    }

    const resume = await Resume.create({
      user: req.user._id,
      originalName: file.originalname,
      fileUrl: file.path,
      filePublicId: file.filename,
      fileType: fileType || 'pdf',
      fileSize: file.size,
      isDefault: resumeCount === 0, // First resume is default
    });

    // Trigger async AI parsing (non-blocking)
    parseResumeAsync(resume._id.toString(), file.path, fileType, req.user._id.toString());

    ApiResponse.created(
      res,
      { resume },
      'Resume uploaded successfully. Parsing in progress...'
    );
  } catch (error) {
    logger.error('Resume upload error:', error);
    next(error);
  }
};

const parseResumeAsync = async (
  resumeId: string,
  fileUrl: string,
  fileType: string,
  userId: string
): Promise<void> => {
  try {
    logger.info(`Starting resume parsing for user ${userId}, resume ${resumeId}`);
    
    const parsedData = await aiService.parseResume(fileUrl, fileType);
    
    logger.info(`Resume parsing completed. Skills found: ${parsedData.skills?.length || 0}`);
    if (parsedData.skills?.length > 0) {
      logger.info(`Sample skills: ${parsedData.skills.slice(0, 5).map(s => s.name).join(', ')}`);
    }

    await Resume.findByIdAndUpdate(resumeId, {
      parsedData,
      isParsed: true,
      parsingError: undefined,
    });

    // Update user profile with extracted data
    const user = await User.findById(userId);
    if (!user) {
      logger.error(`User ${userId} not found when trying to save parsed data`);
      return;
    }

    const updateData: any = {};
    
    // ===== SKILLS =====
    if (parsedData.skills?.length > 0) {
      logger.info(`Current user skills count: ${user.skills.length}`);
      
      // Merge new skills with existing skills (avoid duplicates)
      const existingSkillNames = new Set(
        user.skills.map(s => s.name.toLowerCase())
      );
      
      const newSkills = parsedData.skills
        .filter(s => s.name && s.name.trim().length > 0) // Ensure skill has a name
        .filter(s => !existingSkillNames.has(s.name.toLowerCase()))
        .map(s => ({
          name: s.name,
          level: (s.level as 'beginner' | 'intermediate' | 'advanced' | 'expert') || 'intermediate',
          yearsOfExperience: undefined,
        }));

      logger.info(`New skills to add: ${newSkills.length}`);

      if (newSkills.length > 0) {
        logger.info(`Adding skills: ${newSkills.map(s => s.name).join(', ')}`);
        updateData.$push = { skills: { $each: newSkills } };
      } else {
        logger.info(`No new skills to add (${parsedData.skills.length} skills extracted but all are duplicates or invalid)`);
      }
    } else {
      logger.warn(`No skills extracted from resume ${resumeId}`);
    }

    // ===== EXPERIENCE =====
    if (parsedData.experience?.length > 0) {
      logger.info(`Processing ${parsedData.experience.length} experience entries`);
      logger.info(`Raw experience data: ${JSON.stringify(parsedData.experience, null, 2)}`);
      
      const existingExperience = new Set(
        user.experience.map(e => `${e.title.toLowerCase()}_${e.company.toLowerCase()}`)
      );

      // Helper function to safely parse dates
      const parseDate = (dateStr: string | undefined): Date | undefined => {
        if (!dateStr) return undefined;
        
        // Handle "Present", "Current", "Now", etc.
        const lowerDate = dateStr.toLowerCase().trim();
        if (['present', 'current', 'now', 'ongoing'].includes(lowerDate)) {
          return undefined; // For current positions, endDate should be undefined
        }
        
        const parsed = new Date(dateStr);
        // Check if date is valid
        if (isNaN(parsed.getTime())) {
          logger.warn(`Invalid date string: "${dateStr}", skipping`);
          return undefined;
        }
        return parsed;
      };

      const newExperience = parsedData.experience
        .filter(exp => exp.title && exp.company)
        .filter(exp => !existingExperience.has(`${exp.title.toLowerCase()}_${exp.company.toLowerCase()}`))
        .map(exp => {
          const startDate = parseDate(exp.startDate);
          const endDate = parseDate(exp.endDate);
          
          // If no valid start date, use a default (5 years ago)
          const finalStartDate = startDate || new Date(Date.now() - 5 * 365 * 24 * 60 * 60 * 1000);
          
          // Determine if current based on endDate
          const isCurrent = exp.isCurrent || !exp.endDate || 
                           ['present', 'current', 'now', 'ongoing'].includes(exp.endDate?.toLowerCase()?.trim() || '');
          
          return {
            title: exp.title,
            company: exp.company,
            location: exp.location || undefined,
            startDate: finalStartDate,
            endDate: isCurrent ? undefined : endDate,
            isCurrent: isCurrent,
            description: exp.description || undefined,
          };
        });

      if (newExperience.length > 0) {
        logger.info(`Adding ${newExperience.length} experience entries: ${newExperience.map(e => `${e.title} at ${e.company}`).join(', ')}`);
        logger.info(`Experience entries to add: ${JSON.stringify(newExperience, null, 2)}`);
        if (!updateData.$push) updateData.$push = {};
        updateData.$push.experience = { $each: newExperience };
      } else {
        logger.info('No new experience entries to add (all are duplicates or invalid)');
      }
    }

    // ===== EDUCATION =====
    if (parsedData.education?.length > 0) {
      logger.info(`Processing ${parsedData.education.length} education entries`);
      logger.info(`Raw education data: ${JSON.stringify(parsedData.education, null, 2)}`);
      
      const existingEducation = new Set(
        user.education.map(e => `${e.degree.toLowerCase()}_${e.institution.toLowerCase()}`)
      );

      // Helper function to safely parse dates
      const parseEducationDate = (dateStr: string | undefined): Date | undefined => {
        if (!dateStr) return undefined;
        
        // Handle "Expected 2027", "In Progress", etc.
        const lowerDate = dateStr.toLowerCase().trim();
        if (lowerDate.includes('expected') || lowerDate.includes('progress') || 
            lowerDate.includes('present') || lowerDate.includes('current')) {
          // Extract year if present
          const yearMatch = dateStr.match(/\d{4}/);
          if (yearMatch) {
            return new Date(`${yearMatch[0]}-06-01`); // Use mid-year as default
          }
          return undefined;
        }
        
        const parsed = new Date(dateStr);
        // Check if date is valid
        if (isNaN(parsed.getTime())) {
          logger.warn(`Invalid education date string: "${dateStr}", skipping`);
          return undefined;
        }
        return parsed;
      };

      const newEducation = parsedData.education
        .filter(edu => edu.degree && edu.institution)
        .filter(edu => !existingEducation.has(`${edu.degree.toLowerCase()}_${edu.institution.toLowerCase()}`))
        .map(edu => {
          const startDate = parseEducationDate(edu.startDate);
          const endDate = parseEducationDate(edu.endDate);
          
          // If no valid start date, use a default (4 years ago for typical degree)
          const finalStartDate = startDate || new Date(Date.now() - 4 * 365 * 24 * 60 * 60 * 1000);
          
          return {
            degree: edu.degree,
            institution: edu.institution,
            fieldOfStudy: edu.fieldOfStudy || 'Not Specified',
            startDate: finalStartDate,
            endDate: endDate,
            grade: edu.grade || undefined,
            description: undefined,
          };
        });

      if (newEducation.length > 0) {
        logger.info(`Adding ${newEducation.length} education entries: ${newEducation.map(e => `${e.degree} from ${e.institution}`).join(', ')}`);
        logger.info(`Education entries to add: ${JSON.stringify(newEducation, null, 2)}`);
        if (!updateData.$push) updateData.$push = {};
        updateData.$push.education = { $each: newEducation };
      } else {
        logger.info('No new education entries to add (all are duplicates or invalid)');
      }
    }

    // Apply all updates if any exist
    if (Object.keys(updateData).length > 0) {
      logger.info(`Applying updates to user ${userId}: ${JSON.stringify(Object.keys(updateData))}`);
      
      try {
        const updatedUser = await User.findByIdAndUpdate(
          userId,
          updateData,
          { new: true, runValidators: true }
        );

        if (updatedUser) {
          logger.info(
            `Successfully updated user profile. Skills: ${updatedUser.skills.length}, ` +
            `Experience: ${updatedUser.experience.length}, Education: ${updatedUser.education.length}`
          );
        } else {
          logger.error(`Failed to update user ${userId} with parsed data - user not found`);
        }
      } catch (updateError: any) {
        logger.error(`Error updating user ${userId}:`, updateError);
        logger.error(`Update data that failed: ${JSON.stringify(updateData, null, 2)}`);
        
        // Try to log the specific validation errors
        if (updateError.name === 'ValidationError') {
          Object.keys(updateError.errors).forEach((key) => {
            logger.error(`Validation error on ${key}: ${updateError.errors[key].message}`);
          });
        }
      }
    } else {
      logger.info('No new data to add from resume parsing');
    }

    // Notify user
    const extractedCount = {
      skills: parsedData.skills?.length || 0,
      experience: parsedData.experience?.length || 0,
      education: parsedData.education?.length || 0,
    };
    
    const extractedItems = [];
    if (extractedCount.skills > 0) extractedItems.push(`${extractedCount.skills} skills`);
    if (extractedCount.experience > 0) extractedItems.push(`${extractedCount.experience} roles`);
    if (extractedCount.education > 0) extractedItems.push(`${extractedCount.education} degrees`);
    
    const extractedSummary = extractedItems.length > 0 
      ? extractedItems.join(', ') 
      : 'No data';

    await notificationService.create({
      recipientId: userId,
      type: 'resume_parsed',
      title: 'Resume Parsed Successfully',
      message: `Your resume has been analyzed. Extracted: ${extractedSummary}.`,
      link: '/dashboard/profile',
      channel: 'in_app',
    });

    // 🎯 TASK 2: Trigger automatic job matching after resume parsing
    matchService.matchAfterResumeParsing(userId, resumeId).catch((err) => {
      logger.error(`Background matching failed for user ${userId}:`, err);
    });

    logger.info(`Resume ${resumeId} parsed successfully`);
  } catch (error) {
    await Resume.findByIdAndUpdate(resumeId, {
      isParsed: false,
      parsingError: (error as Error).message,
    });
    logger.error(`Resume parsing failed for ${resumeId}:`, error);
  }
};

export const getMyResumes = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const resumes = await Resume.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .lean();

    ApiResponse.success(res, { resumes });
  } catch (error) {
    next(error);
  }
};

export const getResumeById = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!resume) throw ApiError.notFound('Resume not found');

    ApiResponse.success(res, { resume });
  } catch (error) {
    next(error);
  }
};

export const setDefaultResume = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!resume) throw ApiError.notFound('Resume not found');

    // Unset all defaults
    await Resume.updateMany({ user: req.user._id }, { isDefault: false });
    resume.isDefault = true;
    await resume.save();

    ApiResponse.success(res, { resume }, 'Default resume updated');
  } catch (error) {
    next(error);
  }
};

export const deleteResume = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!resume) throw ApiError.notFound('Resume not found');

    // Delete from cloudinary
    if (resume.filePublicId) {
      await deleteFromCloudinary(resume.filePublicId);
    }

    await Resume.findByIdAndDelete(req.params.id);

    // Set new default if deleted was default
    if (resume.isDefault) {
      const latestResume = await Resume.findOne({ user: req.user._id }).sort({ createdAt: -1 });
      if (latestResume) {
        latestResume.isDefault = true;
        await latestResume.save();
      }
    }

    ApiResponse.success(res, null, 'Resume deleted');
  } catch (error) {
    next(error);
  }
};

export const reParseResume = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const resume = await Resume.findOne({
      _id: req.params.id,
      user: req.user._id,
    });
    if (!resume) throw ApiError.notFound('Resume not found');

    parseResumeAsync(resume._id.toString(), resume.fileUrl, resume.fileType, req.user._id.toString());

    ApiResponse.success(res, null, 'Resume re-parsing initiated');
  } catch (error) {
    next(error);
  }
};
