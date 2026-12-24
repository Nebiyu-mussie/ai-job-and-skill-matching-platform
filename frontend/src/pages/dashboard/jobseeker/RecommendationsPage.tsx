import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { Briefcase, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import RecommendedJobCard from '@/components/jobs/RecommendedJobCard';

export default function RecommendationsPage() {
  const { data: jobsData, isLoading: jobsLoading, error: jobsError } = useQuery({
    queryKey: ['recommendations', 'jobs'],
    queryFn: async () => {
      const response = await api.get('/recommendations/jobs');
      return response.data.data;
    },
  });

  const { data: careerData } = useQuery({
    queryKey: ['recommendations', 'career-paths'],
    queryFn: async () => {
      const response = await api.get('/recommendations/career-paths');
      return response.data.data;
    },
  });

  // Filter high-match jobs (>= 40%) and cap at top 6 with safe defaults
  const allJobs = Array.isArray(jobsData?.jobs) ? jobsData.jobs : [];
  const highMatchJobs = allJobs
    .filter((job: any) => job && typeof job.matchScore === 'number' && job.matchScore >= 40)
    .slice(0, 6);
  const totalHighMatchJobs = allJobs.filter((job: any) => job && typeof job.matchScore === 'number' && job.matchScore >= 40).length;
  const hasMoreJobs = totalHighMatchJobs > 6;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Personalized Recommendations</h1>
        <p className="text-muted-foreground">
          Top high-match jobs and career paths tailored to your profile
        </p>
      </div>

      {/* Recommended Jobs */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Briefcase className="h-6 w-6 text-primary" />
            <h2 className="text-2xl font-semibold">Top Matches for You</h2>
          </div>
          {hasMoreJobs && (
            <Link 
              to="/jobs" 
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
            >
              View All Jobs <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        
        {jobsError ? (
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">Failed to load job recommendations.</p>
            <p className="text-sm text-muted-foreground mt-1">Please try refreshing the page.</p>
          </div>
        ) : jobsLoading ? (
          <div className="grid md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : highMatchJobs.length > 0 ? (
          <div className="grid md:grid-cols-2 gap-4">
            {highMatchJobs.map((job: any) => (
              <RecommendedJobCard key={job._id || Math.random()} job={job} />
            ))}
          </div>
        ) : (
          <div className="border-2 border-dashed rounded-lg p-8 text-center">
            <Briefcase className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-muted-foreground">No high-match jobs found yet.</p>
            <p className="text-sm text-muted-foreground mt-1">Complete your profile to get personalized suggestions!</p>
          </div>
        )}
      </section>

      {/* Career Paths */}
      <section>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-semibold">Career Path Suggestions</h2>
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          {Array.isArray(careerData?.careerPaths) && careerData.careerPaths.length > 0 ? (
            careerData.careerPaths.map((path: any, idx: number) => (
              <div key={idx} className="border rounded-lg p-6">
                <h3 className="text-xl font-semibold mb-2">{path?.title || 'Career Path'}</h3>
                <div className="space-y-2 mb-4">
                  <p className="text-sm">
                    <span className="font-medium">Current Fit:</span> {path?.currentFit || 0}%
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Timeline:</span> {path?.timeline || 'N/A'}
                  </p>
                  <p className="text-sm">
                    <span className="font-medium">Avg Salary:</span> ${(path?.averageSalary || 0).toLocaleString()}
                  </p>
                </div>
                {Array.isArray(path?.requiredSkills) && path.requiredSkills.length > 0 && (
                  <div className="mb-3">
                    <p className="text-sm font-medium mb-2">Required Skills:</p>
                    <div className="flex flex-wrap gap-2">
                      {path.requiredSkills.map((skill: string, i: number) => (
                        <span key={i} className="text-xs bg-secondary px-2 py-1 rounded">
                          {skill || 'Skill'}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
                {Array.isArray(path?.steps) && path.steps.length > 0 && (
                  <div>
                    <p className="text-sm font-medium mb-2">Next Steps:</p>
                    <ul className="text-sm space-y-1 list-disc list-inside">
                      {path.steps.slice(0, 3).map((step: string, i: number) => (
                        <li key={i}>{step || 'Step'}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))
          ) : (
            <div className="col-span-2 border-2 border-dashed rounded-lg p-8 text-center">
              <TrendingUp className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">No career path suggestions available yet.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
