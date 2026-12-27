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
    let skillsAdded = 0;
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
        
        try {
          const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $push: { skills: { $each: newSkills } } },
            { new: true, runValidators: true }
          );
          
          if (updatedUser) {
            skillsAdded = newSkills.length;
            logger.info(`Successfully added ${newSkills.length} skills. Total: ${updatedUser.skills.length}`);
          }
        } catch (error: any) {
          logger.error(`Error adding skills:`, error.message);
        }
      } else {
        logger.info(`No new skills to add (${parsedData.skills.length} skills extracted but all are duplicates or invalid)`);
      }
    } else {
      logger.warn(`No skills extracted from resume ${resumeId}`);
    }

    // ===== EXPERIENCE =====
    let experienceAdded = 0;
    if (parsedData.experience?.length > 0) {
      logger.info(`Processing ${parsedData.experience.length} experience entries`);
      logger.info(`Raw experience data: ${JSON.stringify(parsedData.experience, null, 2)}`);
      
      const existingExperience = new Set(
        user.experience.map(e => `${e.title.toLowerCase()}_${e.company.toLowerCase()}`)
      );

      // Track fallback usage
      let titleFallbackCount = 0;
      let companyFallbackCount = 0;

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
        // Don't filter out entries - apply fallbacks instead
        .map(exp => {
          // Apply fallbacks for required fields FIRST
          const title = (exp.title || 'Position').trim() || 'Position';
          const company = (exp.company || 'Company Not Specified').trim() || 'Company Not Specified';
          
          if (!exp.title) {
            titleFallbackCount++;
            logger.warn(`Experience entry missing title, using fallback: ${JSON.stringify(exp)}`);
          }
          if (!exp.company) {
            companyFallbackCount++;
            logger.warn(`Experience entry missing company, using fallback: ${JSON.stringify(exp)}`);
          }
          
          const startDate = parseDate(exp.startDate);
          const endDate = parseDate(exp.endDate);
          
          // If no valid start date, use a default (5 years ago)
          const finalStartDate = startDate || new Date(Date.now() - 5 * 365 * 24 * 60 * 60 * 1000);
          
          // Determine if current based on endDate
          const isCurrent = exp.isCurrent || !exp.endDate || 
                           ['present', 'current', 'now', 'ongoing'].includes(exp.endDate?.toLowerCase()?.trim() || '');
          
          return {
            title: title,
            company: company,
            location: exp.location || undefined,
            startDate: finalStartDate,
            endDate: isCurrent ? undefined : endDate,
            isCurrent: isCurrent,
            description: exp.description || undefined,
          };
        })
        // Now filter duplicates based on normalized values
        .filter(exp => {
          const key = `${exp.title.toLowerCase()}_${exp.company.toLowerCase()}`;
          return !existingExperience.has(key);
        });

      if (titleFallbackCount > 0 || companyFallbackCount > 0) {
        logger.warn(`Used fallbacks: ${companyFallbackCount} companies, ${titleFallbackCount} titles`);
      }

      if (newExperience.length > 0) {
        logger.info(`Adding ${newExperience.length} experience entries: ${newExperience.map(e => `${e.title} at ${e.company}`).join(', ')}`);
        logger.info(`Experience entries to add: ${JSON.stringify(newExperience, null, 2)}`);
        
        try {
          const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $push: { experience: { $each: newExperience } } },
            { new: true, runValidators: true }
          );
          
          if (updatedUser) {
            experienceAdded = newExperience.length;
            logger.info(`Successfully added ${newExperience.length} experience entries. Total: ${updatedUser.experience.length}`);
          }
        } catch (error: any) {
          logger.error(`Error adding experience:`, error.message);
          if (error.name === 'ValidationError') {
            Object.keys(error.errors || {}).forEach((key) => {
              logger.error(`Experience validation error on ${key}: ${error.errors[key].message}`);
            });
          }
        }
      } else {
        logger.info('No new experience entries to add (all are duplicates or invalid)');
      }
    }

    // ===== EDUCATION =====
    let educationAdded = 0;
    if (parsedData.education?.length > 0) {
      logger.info(`Processing ${parsedData.education.length} education entries`);
      logger.info(`Raw education data: ${JSON.stringify(parsedData.education, null, 2)}`);
      
      const existingEducation = new Set(
        user.education.map(e => `${e.degree.toLowerCase()}_${e.institution.toLowerCase()}`)
      );

      // Track fallback usage
      let institutionFallbackCount = 0;
      let degreeFallbackCount = 0;

      // Helper function to normalize degree names
      const normalizeDegree = (degreeStr: string | undefined): string => {
        if (!degreeStr) return 'Other';
        
        const lower = degreeStr.toLowerCase().trim();
        
        // Bachelor's variations
        if (lower.match(/\b(bachelor|b\.?s\.?|b\.?a\.?|bsc|ba|undergraduate)\b/i)) {
          if (lower.includes('science')) return 'Bachelor of Science';
          if (lower.includes('arts')) return 'Bachelor of Arts';
          if (lower.includes('engineering')) return 'Bachelor of Engineering';
          if (lower.includes('commerce')) return 'Bachelor of Commerce';
          return 'Bachelor\'s Degree';
        }
        
        // Master's variations
        if (lower.match(/\b(master|m\.?s\.?|m\.?a\.?|msc|ma|mba|postgraduate)\b/i)) {
          if (lower.includes('business')) return 'Master of Business Administration';
          if (lower.includes('science')) return 'Master of Science';
          if (lower.includes('arts')) return 'Master of Arts';
          if (lower.includes('engineering')) return 'Master of Engineering';
          return 'Master\'s Degree';
        }
        
        // PhD variations
        if (lower.match(/\b(phd|ph\.?d\.?|doctorate|doctoral)\b/i)) {
          return 'Doctor of Philosophy (PhD)';
        }
        
        // Diploma/Certificate
        if (lower.match(/\b(diploma|certificate|cert)\b/i)) {
          if (lower.includes('graduate')) return 'Graduate Diploma';
          if (lower.includes('postgraduate')) return 'Postgraduate Diploma';
          return 'Diploma';
        }
        
        // Associate's
        if (lower.match(/\b(associate|a\.?s\.?|a\.?a\.?)\b/i)) {
          return 'Associate Degree';
        }
        
        // If nothing matches, return cleaned original
        return degreeStr.trim() || 'Other';
      };

      // Helper function to normalize field of study
      const normalizeFieldOfStudy = (field: string | undefined, degree: string): string => {
        if (field && field.trim().length > 0 && field.toLowerCase() !== 'not specified') {
          return field.trim();
        }
        
        // Try to extract from degree string
        const degreeStr = degree.toLowerCase();
        if (degreeStr.includes('computer science') || degreeStr.includes('cs')) return 'Computer Science';
        if (degreeStr.includes('engineering')) return 'Engineering';
        if (degreeStr.includes('business')) return 'Business Administration';
        if (degreeStr.includes('science')) return 'Science';
        if (degreeStr.includes('arts')) return 'Arts';
        
        return 'General Studies';
      };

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
        // Don't filter out entries - apply fallbacks instead
        .map(edu => {
          // Apply fallbacks for required fields FIRST
          const rawDegree = edu.degree || 'Degree';
          const rawInstitution = edu.institution || 'Institution Not Specified';
          
          if (!edu.degree) {
            degreeFallbackCount++;
            logger.warn(`Education entry missing degree, using fallback: ${JSON.stringify(edu)}`);
          }
          if (!edu.institution) {
            institutionFallbackCount++;
            logger.warn(`Education entry missing institution, using fallback: ${JSON.stringify(edu)}`);
          }
          
          const normalizedDegree = normalizeDegree(rawDegree);
          const finalInstitution = rawInstitution.trim() || 'Institution Not Specified';
          const startDate = parseEducationDate(edu.startDate);
          const endDate = parseEducationDate(edu.endDate);
          
          // If no valid start date, use a default (4 years ago for typical degree)
          const finalStartDate = startDate || new Date(Date.now() - 4 * 365 * 24 * 60 * 60 * 1000);
          
          // Normalize field of study - REQUIRED field
          const finalFieldOfStudy = normalizeFieldOfStudy(edu.fieldOfStudy, rawDegree);
          
          return {
            degree: normalizedDegree,
            institution: finalInstitution,
            fieldOfStudy: finalFieldOfStudy,
            startDate: finalStartDate,
            endDate: endDate,
            grade: edu.grade || undefined,
            description: undefined,
            _rawDegree: rawDegree,
            _rawInstitution: rawInstitution,
          };
        })
        // Now filter duplicates based on normalized values
        .filter(edu => {
          const key = `${edu.degree.toLowerCase()}_${edu.institution.toLowerCase()}`;
          return !existingEducation.has(key);
        });
      
      if (institutionFallbackCount > 0 || degreeFallbackCount > 0) {
        logger.warn(`Used fallbacks: ${institutionFallbackCount} institutions, ${degreeFallbackCount} degrees`);
      }

      if (newEducation.length > 0) {
        logger.info(`Adding ${newEducation.length} education entries: ${newEducation.map(e => `${e.degree} in ${e.fieldOfStudy} from ${e.institution}`).join(', ')}`);
        logger.info(`Education entries to add: ${JSON.stringify(newEducation, null, 2)}`);
        
        try {
          const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $push: { education: { $each: newEducation } } },
            { new: true, runValidators: true }
          );
          
          if (updatedUser) {
            educationAdded = newEducation.length;
            logger.info(`Successfully added ${newEducation.length} education entries. Total: ${updatedUser.education.length}`);
          }
        } catch (error: any) {
          logger.error(`Error adding education:`, error.message);
          if (error.name === 'ValidationError') {
            Object.keys(error.errors || {}).forEach((key) => {
              logger.error(`Education validation error on ${key}: ${error.errors[key].message}`);
            });
          }
          logger.error(`Failed education data: ${JSON.stringify(newEducation, null, 2)}`);
        }
      } else {
        logger.info('No new education entries to add (all are duplicates or invalid)');
      }
    }

    // Notify user with accurate counts
    const extractedCount = {
      skills: parsedData.skills?.length || 0,
      experience: parsedData.experience?.length || 0,
      education: parsedData.education?.length || 0,
    };
    
    const savedCount = {
      skills: skillsAdded,
      experience: experienceAdded,
      education: educationAdded,
    };
    
    const extractedItems = [];
    if (savedCount.skills > 0) extractedItems.push(`${savedCount.skills} skills`);
    if (savedCount.experience > 0) extractedItems.push(`${savedCount.experience} roles`);
    if (savedCount.education > 0) extractedItems.push(`${savedCount.education} degrees`);
    
    const extractedSummary = extractedItems.length > 0 
      ? extractedItems.join(', ') 
      : 'No new data';

    logger.info(`Resume parsing complete. Extracted: ${extractedCount.skills} skills, ${extractedCount.experience} experience, ${extractedCount.education} education. Saved: ${extractedSummary}`);

    await notificationService.create({
      recipientId: userId,
      type: 'resume_parsed',
      title: 'Resume Parsed Successfully',
      message: `Your resume has been analyzed. Added: ${extractedSummary}.`,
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

export const downloadResume = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user) throw ApiError.unauthorized();

    const resume = await Resume.findById(req.params.id).populate('user', 'firstName lastName');

    if (!resume) throw ApiError.notFound('Resume not found');

    // Check authorization - owner or employer viewing an application
    const isOwner = resume.user._id.toString() === req.user._id.toString();
    const isEmployer = req.user.role === 'employer';
    const isAdmin = req.user.role === 'admin';

    if (!isOwner && !isEmployer && !isAdmin) {
      throw ApiError.forbidden('Not authorized to download this resume');
    }

    if (!resume.fileUrl) {
      throw ApiError.notFound('Resume file is no longer available on the server');
    }

    // Build proper filename with .pdf extension
    let filename = resume.originalName || `${(resume.user as any).firstName}_${(resume.user as any).lastName}_Resume`;
    
    // Ensure filename ends with .pdf (unless it already has a valid extension)
    const hasValidExtension = /\.(pdf|doc|docx)$/i.test(filename);
    if (!hasValidExtension) {
      filename = `${filename}.pdf`;
    }

    // Sanitize filename to prevent header injection
    const safeFilename = filename.replace(/[^\w\s.-]/g, '_');

    // Fetch file from Cloudinary (or local URL) as buffer
    logger.info(`Downloading resume from: ${resume.fileUrl}`);
    const fileResponse = await fetch(resume.fileUrl);

    if (!fileResponse.ok) {
      logger.error(`Failed to fetch resume from ${resume.fileUrl}: ${fileResponse.status} ${fileResponse.statusText}`);
      throw ApiError.notFound('Resume file could not be retrieved from storage');
    }

    const arrayBuffer = await fileResponse.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Get content type from upstream response or fallback to application/pdf
    const contentType = fileResponse.headers.get('content-type') || 'application/pdf';

    // Set proper headers for download
    res.setHeader('Content-Type', contentType);
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.setHeader('Content-Length', buffer.length.toString());

    // Send the file buffer directly
    res.send(buffer);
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
