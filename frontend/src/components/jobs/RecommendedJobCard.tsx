import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { 
  MapPin, 
  Briefcase, 
  DollarSign,
  Banknote,
  Calendar, 
  BookOpen, 
  ExternalLink, 
  Loader2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { cn } from '@/lib/utils';
import api from '@/lib/api';

interface CourseRecommendation {
  title: string;
  platform: string;
  url: string;
  description: string;
  duration: string;
  level: 'beginner' | 'intermediate' | 'advanced';
}

interface JobCardProps {
  job: any;
}

export default function RecommendedJobCard({ job }: JobCardProps) {
  const [showCourses, setShowCourses] = useState(false);

  // Safely extract job data with defaults
  const jobId = job?._id || '';
  const matchScore = typeof job?.matchScore === 'number' ? job.matchScore : 0;
  
  // Extract match details if available, otherwise use empty arrays
  const matchDetails = job?.matchDetails || {};
  const matchedSkills = Array.isArray(matchDetails?.matchedSkills) ? matchDetails.matchedSkills : [];
  const missingSkills = Array.isArray(matchDetails?.missingSkills) ? matchDetails.missingSkills : [];
  
  // Extract job required skills to show as "skills to develop" if matchDetails not available
  const jobRequiredSkills = Array.isArray(job?.requiredSkills) 
    ? job.requiredSkills.map((s: any) => typeof s === 'string' ? s : s?.name || '').filter(Boolean)
    : [];
  
  // If we don't have matchDetails, show job required skills as skills to develop
  const skillsToShow = missingSkills.length > 0 ? missingSkills : jobRequiredSkills.slice(0, 5);
  
  // Skill match scores with safe defaults
  const skillMatchScore = typeof matchDetails?.skillMatch === 'number' ? matchDetails.skillMatch : 0;
  const experienceMatchScore = typeof matchDetails?.experienceMatch === 'number' ? matchDetails.experienceMatch : 0;
  const educationMatchScore = typeof matchDetails?.educationMatch === 'number' ? matchDetails.educationMatch : 0;

  // Fetch job-specific course recommendations for missing skills
  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: ['job-courses', jobId, skillsToShow],
    queryFn: async () => {
      if (skillsToShow.length === 0) return { courses: [] };
      const response = await api.post('/recommendations/courses/for-skills', {
        missingSkills: skillsToShow,
      });
      return response.data.data;
    },
    enabled: showCourses && skillsToShow.length > 0,
  });

  const courses: CourseRecommendation[] = Array.isArray(coursesData?.courses) ? coursesData.courses : [];

  const getMatchLevel = (score: number) => {
    if (score >= 80) return { label: 'Excellent', color: 'text-emerald-600', bg: 'bg-emerald-100' };
    if (score >= 60) return { label: 'Good', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (score >= 40) return { label: 'Fair', color: 'text-amber-600', bg: 'bg-amber-100' };
    return { label: 'Low', color: 'text-red-600', bg: 'bg-red-100' };
  };

  const matchLevel = getMatchLevel(matchScore);

  // Helper function to safely format location (can be string or object)
  const formatLocation = (loc: any): string => {
    if (!loc) return 'Remote';
    if (typeof loc === 'string') return loc;
    if (typeof loc === 'object') {
      if (loc.isRemote) return loc.remoteType ? `Remote (${loc.remoteType})` : 'Remote';
      const parts = [loc.city, loc.country].filter(Boolean);
      return parts.length > 0 ? parts.join(', ') : 'Remote';
    }
    return 'Remote';
  };

  // Safe extraction of company info
  const companyName = job?.employer?.companyName || job?.companyName || '';
  const location = formatLocation(job?.location);
  const jobType = job?.jobType || 'Full-time';
  const title = job?.title || 'Job Title';
  const createdAt = job?.createdAt || new Date().toISOString();
  
  // Safe salary extraction with number checks and currency
  const currency = job?.salary?.currency || 'ETB';
  const salaryMin = typeof job?.salary?.min === 'number' ? job.salary.min : 
                    typeof job?.salaryRange?.min === 'number' ? job.salaryRange.min : null;
  const salaryMax = typeof job?.salary?.max === 'number' ? job.salary.max :
                    typeof job?.salaryRange?.max === 'number' ? job.salaryRange.max : null;
  
  // Format salary with proper currency
  const formatSalary = (amount: number | null) => {
    if (amount === null) return '';
    if (currency === 'ETB') {
      return `${currency} ${(amount / 1000).toFixed(0)}K`;
    }
    return `${currency} ${amount.toLocaleString()}`;
  };

  return (
    <div className="border rounded-lg hover:shadow-lg transition bg-card">
      {/* Job Header */}
      <Link to={`/jobs/${jobId}`} className="block p-6 hover:bg-accent/50 transition">
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1">
            <h3 className="font-bold text-lg mb-1 hover:text-primary transition">
              {title}
            </h3>
            <p className="text-sm text-muted-foreground font-medium">
              {companyName}
            </p>
          </div>
          <div className={cn('px-3 py-1 rounded-full text-xs font-semibold', matchLevel.bg, matchLevel.color)}>
            {matchScore}% Match
          </div>
        </div>

        <div className="flex flex-wrap gap-3 text-sm text-muted-foreground mb-4">
          <div className="flex items-center gap-1">
            <MapPin className="h-4 w-4" />
            <span>{location}</span>
          </div>
          <div className="flex items-center gap-1">
            <Briefcase className="h-4 w-4" />
            <span className="capitalize">{jobType}</span>
          </div>
          {(salaryMin !== null || salaryMax !== null) && (
            <div className="flex items-center gap-1">
              {currency === 'USD' ? (
                <DollarSign className="h-4 w-4" />
              ) : (
                <Banknote className="h-4 w-4" />
              )}
              <span>
                {salaryMin !== null ? formatSalary(salaryMin) : ''}{salaryMin !== null && salaryMax !== null ? ' - ' : ''}{salaryMax !== null ? formatSalary(salaryMax) : ''}
              </span>
            </div>
          )}
          <div className="flex items-center gap-1">
            <Calendar className="h-4 w-4" />
            <span>{new Date(createdAt).toLocaleDateString()}</span>
          </div>
        </div>

        {/* Match Breakdown - only show if we have match details */}
        {(skillMatchScore > 0 || experienceMatchScore > 0 || educationMatchScore > 0) && (
          <div className="grid grid-cols-3 gap-2 mb-4">
            <div className="text-center p-2 rounded bg-muted/50">
              <div className="text-xs text-muted-foreground">Skills</div>
              <div className="text-sm font-bold">{skillMatchScore}%</div>
            </div>
            <div className="text-center p-2 rounded bg-muted/50">
              <div className="text-xs text-muted-foreground">Experience</div>
              <div className="text-sm font-bold">{experienceMatchScore}%</div>
            </div>
            <div className="text-center p-2 rounded bg-muted/50">
              <div className="text-xs text-muted-foreground">Education</div>
              <div className="text-sm font-bold">{educationMatchScore}%</div>
            </div>
          </div>
        )}

        {/* Skills Preview */}
        <div className="space-y-2">
          {matchedSkills.length > 0 && (
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                <span className="text-xs font-medium text-muted-foreground">
                  You have ({matchedSkills.length})
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {matchedSkills.slice(0, 4).map((skill: string, idx: number) => (
                  <span
                    key={`matched-${idx}`}
                    className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-medium"
                  >
                    {skill || 'Skill'}
                  </span>
                ))}
                {matchedSkills.length > 4 && (
                  <span className="px-2 py-0.5 text-xs text-muted-foreground">
                    +{matchedSkills.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}

          {skillsToShow.length > 0 && (
            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <AlertCircle className="h-3 w-3 text-amber-500" />
                <span className="text-xs font-medium text-muted-foreground">
                  {missingSkills.length > 0 ? `To develop (${skillsToShow.length})` : `Required skills (${skillsToShow.length})`}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {skillsToShow.slice(0, 4).map((skill: string, idx: number) => (
                  <span
                    key={`missing-${idx}`}
                    className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-700 text-xs font-medium"
                  >
                    {skill || 'Skill'}
                  </span>
                ))}
                {skillsToShow.length > 4 && (
                  <span className="px-2 py-0.5 text-xs text-muted-foreground">
                    +{skillsToShow.length - 4} more
                  </span>
                )}
              </div>
            </div>
          )}
        </div>
      </Link>

      {/* Course Toggle Section */}
      {skillsToShow.length > 0 && (
        <div className="border-t px-6 pb-6">
          <button
            onClick={() => setShowCourses(!showCourses)}
            className="w-full mt-4 py-2 px-4 rounded-lg bg-primary/10 hover:bg-primary/20 text-primary font-medium text-sm flex items-center justify-center gap-2 transition"
          >
            <BookOpen className="h-4 w-4" />
            {showCourses ? 'Hide Courses' : 'View Courses'}
            {showCourses ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>

          {showCourses && (
            <div className="mt-4">
              {coursesLoading ? (
                <div className="flex items-center justify-center py-6">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              ) : courses.length > 0 ? (
                <div className="space-y-3">
                  <p className="text-xs text-muted-foreground mb-3">
                    Recommended courses to develop skills for this job:
                  </p>
                  {courses.slice(0, 3).map((course, index) => (
                    <div
                      key={`course-${index}`}
                      className="p-3 rounded-lg bg-gradient-to-br from-primary/5 to-transparent border"
                    >
                      <div className="flex items-start gap-2">
                        <BookOpen className="h-4 w-4 text-primary flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <h5 className="font-semibold text-sm mb-1">{course?.title || 'Course'}</h5>
                          <p className="text-xs text-muted-foreground mb-2 line-clamp-2">
                            {course?.description || ''}
                          </p>
                          <div className="flex flex-wrap items-center gap-2 mb-2">
                            <span className="text-xs text-primary font-medium">{course?.platform || 'Online'}</span>
                            {course?.duration && (
                              <>
                                <span className="text-xs text-muted-foreground">•</span>
                                <span className="text-xs text-muted-foreground">{course.duration}</span>
                              </>
                            )}
                            {course?.level && (
                              <>
                                <span className="text-xs text-muted-foreground">•</span>
                                <span className="text-xs text-primary font-medium capitalize">
                                  {course.level}
                                </span>
                              </>
                            )}
                          </div>
                          {course?.url && (
                            <a
                              href={course.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
                              onClick={(e) => e.stopPropagation()}
                            >
                              View Course <ExternalLink className="h-3 w-3" />
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                  {courses.length > 3 && (
                    <p className="text-xs text-muted-foreground text-center">
                      +{courses.length - 3} more courses available
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No course recommendations available.
                </p>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
