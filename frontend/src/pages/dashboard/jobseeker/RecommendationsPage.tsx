import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import SkeletonCard from '@/components/ui/SkeletonCard';
import { Briefcase, ArrowRight } from 'lucide-react';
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
          Top high-match jobs tailored to your profile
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
    </div>
  );
}
