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
    let { missingSkills = [] } = req.body;
    const user = req.user;
    const userSkills = user.skills?.map((s: any) => s.name) || [];

    // Normalize missingSkills: handle array, comma-separated string, or array of objects
    if (typeof missingSkills === 'string') {
      missingSkills = missingSkills.split(',').map((s: string) => s.trim()).filter(Boolean);
    } else if (Array.isArray(missingSkills)) {
      // Handle array of objects with name property or plain strings
      missingSkills = missingSkills.map((s: any) => 
        typeof s === 'object' && s.name ? s.name : String(s)
      ).filter(Boolean);
    } else {
      missingSkills = [];
    }

    if (!Array.isArray(missingSkills) || missingSkills.length === 0) {
      ApiResponse.success(res, { courses: [] });
      return;
    }

    // Generate course recommendations for the specific missing skills
    const courses = await generateCourseRecommendations(
      missingSkills.slice(0, 8),
      userSkills
    );

    // Trigger curated fallback if AI service failed or returned empty array
    if (!courses || courses.length === 0) {
      // Import the fallback generator from ai.service
      const { generateFallbackCourseRecommendations } = require('../services/ai.service');
      const fallbackCourses = generateFallbackCourseRecommendations(missingSkills.slice(0, 8));
      ApiResponse.success(res, { courses: fallbackCourses });
      return;
    }

    ApiResponse.success(res, { courses });
  } catch (error) { 
    next(error); 
  }
});

// Get full curated course catalog for Courses page (public access)
router.get('/courses/catalog', async (_req: any, res, next): Promise<void> => {
  try {
    // Export all curated courses as a flat array with skill tags
    const curatedCourses = [
      // Tech Courses
      { skill: 'Docker', title: 'Docker for Beginners', platform: 'freeCodeCamp', url: 'https://www.youtube.com/watch?v=fqMOX6JJhGo', description: 'Complete Docker tutorial covering containers, images, volumes, and Docker Compose.', duration: '3 hours', level: 'beginner' },
      { skill: 'GraphQL', title: 'GraphQL with React: The Complete Developers Guide', platform: 'Udemy', url: 'https://www.udemy.com/course/graphql-with-react-course/', description: 'Build scalable APIs with GraphQL, Apollo Client, and React.', duration: '13 hours', level: 'intermediate' },
      { skill: 'TypeScript', title: 'Understanding TypeScript', platform: 'Udemy', url: 'https://www.udemy.com/course/understanding-typescript/', description: 'Master TypeScript fundamentals, advanced types, decorators, and more.', duration: '15 hours', level: 'beginner' },
      { skill: 'React', title: 'React - The Complete Guide 2024', platform: 'Udemy', url: 'https://www.udemy.com/course/react-the-complete-guide-incl-redux/', description: 'Master React with Hooks, Context, Redux, React Router, and Next.js.', duration: '48 hours', level: 'intermediate' },
      { skill: 'Node.js', title: 'The Complete Node.js Developer Course', platform: 'Udemy', url: 'https://www.udemy.com/course/the-complete-nodejs-developer-course-2/', description: 'Learn Node.js by building real-world applications with Express, MongoDB, REST APIs.', duration: '35 hours', level: 'intermediate' },
      { skill: 'MongoDB', title: 'MongoDB - The Complete Developer\'s Guide', platform: 'Udemy', url: 'https://www.udemy.com/course/mongodb-the-complete-developers-guide/', description: 'Master MongoDB from basics to advanced aggregation, sharding, and replication.', duration: '17 hours', level: 'intermediate' },
      { skill: 'AWS', title: 'AWS Certified Developer Associate', platform: 'Coursera', url: 'https://www.coursera.org/learn/aws-certified-developer-associate', description: 'Prepare for AWS certification and learn core AWS services for developers.', duration: '4 weeks', level: 'intermediate' },
      { skill: 'Python', title: 'Complete Python Bootcamp', platform: 'Udemy', url: 'https://www.udemy.com/course/complete-python-bootcamp/', description: 'Go from beginner to advanced Python developer with hands-on projects.', duration: '22 hours', level: 'beginner' },
      { skill: 'JavaScript', title: 'JavaScript Algorithms and Data Structures', platform: 'freeCodeCamp', url: 'https://www.freecodecamp.org/learn/javascript-algorithms-and-data-structures/', description: 'Free comprehensive JavaScript course with interactive challenges.', duration: '300 hours', level: 'beginner' },
      { skill: 'Kubernetes', title: 'Kubernetes for Developers', platform: 'Udemy', url: 'https://www.udemy.com/course/kubernetes-for-developers/', description: 'Learn Kubernetes architecture, deployments, services, and production patterns.', duration: '12 hours', level: 'advanced' },
      { skill: 'Next.js', title: 'Next.js & React - The Complete Guide', platform: 'Udemy', url: 'https://www.udemy.com/course/nextjs-react-the-complete-guide/', description: 'Build production-ready apps with Next.js, React Server Components, and App Router.', duration: '20 hours', level: 'intermediate' },
      { skill: 'Redux', title: 'Modern React with Redux', platform: 'Udemy', url: 'https://www.udemy.com/course/react-redux/', description: 'Master Redux state management, Redux Toolkit, and async logic with Redux Thunk.', duration: '25 hours', level: 'intermediate' },
      { skill: 'PostgreSQL', title: 'The Complete SQL Bootcamp', platform: 'Udemy', url: 'https://www.udemy.com/course/the-complete-sql-bootcamp/', description: 'Master SQL and PostgreSQL with real-world database projects.', duration: '9 hours', level: 'beginner' },
      { skill: 'Git', title: 'Git & GitHub - The Practical Guide', platform: 'Udemy', url: 'https://www.udemy.com/course/git-github-practical-guide/', description: 'Learn Git version control, branching, merging, and collaborative workflows.', duration: '7 hours', level: 'beginner' },
      { skill: 'REST API', title: 'REST APIs with Node.js and Express', platform: 'Udemy', url: 'https://www.udemy.com/course/nodejs-api-tutorial/', description: 'Build secure, scalable REST APIs with authentication and best practices.', duration: '10 hours', level: 'intermediate' },
      
      // Non-Tech Courses for Broader Industries
      { skill: 'Financial Modeling', title: 'Financial Modeling & Valuation in Excel', platform: 'Udemy', url: 'https://www.udemy.com/course/complete-financial-analyst-course/', description: 'Master financial modeling, valuation, budgeting, and forecasting using Excel. Essential for banking and finance professionals.', duration: '16 hours', level: 'intermediate' },
      { skill: 'Project Management', title: 'Project Management Fundamentals', platform: 'Coursera', url: 'https://www.coursera.org/learn/project-management-basics', description: 'Learn project planning, execution, monitoring, and control. Covers Agile, Waterfall, and hybrid methodologies.', duration: '4 weeks', level: 'beginner' },
      { skill: 'Digital Marketing', title: 'Digital Marketing Specialization', platform: 'Coursera', url: 'https://www.coursera.org/specializations/digital-marketing', description: 'Comprehensive digital marketing training covering SEO, social media, analytics, and content marketing strategies.', duration: '6 months', level: 'beginner' },
      { skill: 'Supply Chain', title: 'Supply Chain Fundamentals', platform: 'edX', url: 'https://www.edx.org/learn/supply-chain-management', description: 'Understand supply chain operations, logistics, inventory management, and procurement strategies for global markets.', duration: '6 weeks', level: 'intermediate' },
      { skill: 'Human Resources', title: 'Human Resource Management: HR for People Managers', platform: 'Coursera', url: 'https://www.coursera.org/learn/hr-management-people-managers', description: 'Learn recruitment, performance management, employee development, and HR best practices.', duration: '4 weeks', level: 'beginner' },
      { skill: 'Business Communication', title: 'Business Communication Skills', platform: 'Udemy', url: 'https://www.udemy.com/course/business-communication-skills/', description: 'Master professional communication, presentation skills, email etiquette, and leadership communication.', duration: '8 hours', level: 'beginner' },
      { skill: 'Data Analysis', title: 'Excel Skills for Business Specialization', platform: 'Coursera', url: 'https://www.coursera.org/specializations/excel', description: 'Advanced Excel training covering pivot tables, formulas, macros, and data visualization for business analysis.', duration: '6 months', level: 'intermediate' },
      { skill: 'Leadership', title: 'Inspirational Leadership: Leading with Sense', platform: 'Coursera', url: 'https://www.coursera.org/learn/inspirational-leadership', description: 'Develop leadership skills, emotional intelligence, team motivation, and strategic decision-making.', duration: '4 weeks', level: 'intermediate' },
    ];

    ApiResponse.success(res, { courses: curatedCourses, total: curatedCourses.length });
  } catch (error) { 
    next(error); 
  }
});

export default router;
