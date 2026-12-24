import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.middleware';
import { Job } from '../models/Job.model';
import { Course } from '../models/Course.model';
import { MatchResult } from '../models/MatchResult.model';
import { Application } from '../models/Application.model';
import { ApiResponse } from '../utils/ApiResponse';
import { generateCourseRecommendations, CourseRecommendation } from '../services/ai.service';

const router = Router();

// Get personalized job recommendations
router.get('/jobs', authenticate, authorize('jobseeker'), async (req: any, res, next) => {
  try {
    const user = req.user;
    const userSkills = user.skills?.map((s: any) => s.name) || [];

    // Get jobs user hasn't applied to
    const appliedJobIds = await Application.find({ applicant: user._id })
      .distinct('job');

    // Find matching active jobs
    const jobs = await Job.find({
      status: 'active',
      _id: { $nin: appliedJobIds },
      'requiredSkills.name': {
        $in: userSkills.map((s: string) => new RegExp(s, 'i')),
      },
    })
      .sort({ createdAt: -1 })
      .limit(20)
      .populate('employer', 'companyName logo isVerified location')
      .lean();

    // Get existing match scores
    const matchResults = await MatchResult.find({
      user: user._id,
      job: { $in: jobs.map((j: any) => j._id) },
    }).lean();

    const matchMap = new Map(
      matchResults.map((m) => [m.job.toString(), m.overallScore])
    );

    const recommendedJobs = jobs
      .map((job: any) => ({
        ...job,
        matchScore: matchMap.get(job._id.toString()) || 0,
      }))
      .sort((a: any, b: any) => b.matchScore - a.matchScore);

    ApiResponse.success(res, { jobs: recommendedJobs });
  } catch (error) { next(error); }
});

// Get AI-powered course recommendations based on missing skills from high-match/applied/saved jobs
router.get('/courses', authenticate, authorize('jobseeker'), async (req: any, res, next) => {
  try {
    const user = req.user;
    const userSkills = user.skills?.map((s: any) => s.name) || [];

    // Get jobs the user applied to or bookmarked
    const appliedJobs = await Application.find({ applicant: user._id })
      .distinct('job');
    
    // Import Bookmark model dynamically to avoid circular dependency
    const { Bookmark } = require('../models/Bookmark.model');
    const bookmarkedJobs = await Bookmark.find({ 
      user: user._id, 
      resourceType: 'job' 
    }).distinct('resource');
    
    const relevantJobIds = [...appliedJobs, ...bookmarkedJobs];

    // Find match results for:
    // 1. High-match jobs (>= 50% match score)
    // 2. Jobs user applied to or saved
    const topMatches = await MatchResult.find({
      user: user._id,
      $or: [
        { overallScore: { $gte: 50 } },
        { job: { $in: relevantJobIds } }
      ]
    })
      .sort({ overallScore: -1 })
      .limit(15)
      .lean();

    const missingSkillsSet = new Set<string>();
    topMatches.forEach((m) => {
      m.missingSkills.forEach((s) => missingSkillsSet.add(s));
    });

    const missingSkills = Array.from(missingSkillsSet).slice(0, 10);

    // Generate AI-powered course recommendations
    let aiRecommendations: CourseRecommendation[] = [];
    if (missingSkills.length > 0) {
      aiRecommendations = await generateCourseRecommendations(missingSkills, userSkills);
    }

    // Also get database courses as additional options
    const dbCourses = await Course.find({
      isActive: true,
      $or: [
        { skills: { $in: missingSkills.map((s) => new RegExp(s, 'i')) } },
        { skills: { $in: userSkills.map((s: string) => new RegExp(s, 'i')) } },
      ],
    })
      .sort({ rating: -1, enrollments: -1 })
      .limit(10)
      .lean();

    ApiResponse.success(res, { 
      aiRecommendations,
      courses: dbCourses, 
      targetSkills: missingSkills,
      matchedJobsCount: topMatches.length
    });
  } catch (error) { next(error); }
});

// Get career path recommendations
router.get('/career-paths', authenticate, authorize('jobseeker'), async (_req: any, res, next) => {
  try {

    const careerPaths = [
      {
        title: 'Senior Software Engineer',
        currentFit: 75,
        requiredSkills: ['System Design', 'Cloud Architecture', 'Leadership'],
        timeline: '2-3 years',
        averageSalary: 120000,
        steps: [
          'Master advanced data structures',
          'Learn system design principles',
          'Build leadership skills',
          'Contribute to open source',
          'Get AWS/GCP certification',
        ],
      },
      {
        title: 'Tech Lead',
        currentFit: 60,
        requiredSkills: ['Team Management', 'Architecture Design', 'Mentoring'],
        timeline: '3-5 years',
        averageSalary: 150000,
        steps: [
          'Lead small projects',
          'Mentor junior developers',
          'Learn agile methodologies',
          'Improve communication skills',
        ],
      },
    ];

    ApiResponse.success(res, { careerPaths });
  } catch (error) { next(error); }
});

// Get course recommendations for specific missing skills (used on job detail page)
router.post('/courses/for-skills', authenticate, authorize('jobseeker'), async (req: any, res, next): Promise<void> => {
  try {
    const { missingSkills = [] } = req.body;
    const user = req.user;
    const userSkills = user.skills?.map((s: any) => s.name) || [];

    if (!Array.isArray(missingSkills) || missingSkills.length === 0) {
      ApiResponse.success(res, { courses: [] });
      return;
    }

    // Generate course recommendations for the specific missing skills
    const courses = await generateCourseRecommendations(
      missingSkills.slice(0, 8),
      userSkills
    );

    ApiResponse.success(res, { courses });
  } catch (error) { 
    next(error); 
  }
});

export default router;
