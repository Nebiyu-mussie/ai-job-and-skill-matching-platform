import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { BarChart3, TrendingUp, Users, Briefcase, CheckCircle, Clock } from 'lucide-react';

export default function EmployerAnalyticsPage() {
  // Fetch employer jobs
  const { data: jobsData, isLoading: jobsLoading } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: async () => {
      const response = await api.get('/jobs/employer/my-jobs');
      return response.data.data;
    },
  });

  // Fetch employer applications
  const { data: applicationsData, isLoading: applicationsLoading } = useQuery({
    queryKey: ['employer-applications'],
    queryFn: async () => {
      const response = await api.get('/applications/employer');
      return response.data.data;
    },
  });

  if (jobsLoading || applicationsLoading) return <LoadingSpinner fullScreen />;

  const jobs = jobsData || [];
  const applications = applicationsData || [];

  // Calculate real metrics
  const totalJobs = jobs.length;
  const totalApplications = applications.length;
  const acceptedApplications = applications.filter((app: any) => app.status === 'accepted').length;
  const shortlistedApplications = applications.filter((app: any) => app.status === 'shortlisted' || app.status === 'interview').length;
  
  // Calculate average match score
  const applicationsWithScores = applications.filter((app: any) => app.matchScore != null);
  const avgMatchScore = applicationsWithScores.length > 0
    ? Math.round(applicationsWithScores.reduce((sum: number, app: any) => sum + (app.matchScore || 0), 0) / applicationsWithScores.length)
    : 0;

  // Get top performing jobs (sorted by application count)
  const topJobs = [...jobs]
    .sort((a: any, b: any) => (b.applicationCount || 0) - (a.applicationCount || 0))
    .slice(0, 5);

  // Status breakdown for Application Trends
  const statusCounts = applications.reduce((acc: any, app: any) => {
    acc[app.status] = (acc[app.status] || 0) + 1;
    return acc;
  }, {});

  const metrics = [
    { icon: Briefcase, label: 'Active Jobs', value: totalJobs, color: 'text-blue-500' },
    { icon: Users, label: 'Total Applications', value: totalApplications, color: 'text-green-500' },
    { icon: CheckCircle, label: 'Accepted', value: acceptedApplications, color: 'text-emerald-500' },
    { icon: BarChart3, label: 'Avg Match Score', value: `${avgMatchScore}%`, color: 'text-orange-500' },
  ];

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Analytics & Insights</h1>

      <div className="grid md:grid-cols-4 gap-6">
        {metrics.map((metric, idx) => (
          <div key={idx} className="border rounded-lg p-6 bg-card">
            <metric.icon className={`h-8 w-8 mb-3 ${metric.color}`} />
            <p className="text-3xl font-bold mb-1">{metric.value}</p>
            <p className="text-sm text-muted-foreground">{metric.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="border rounded-lg p-6 bg-card">
          <h2 className="text-xl font-semibold mb-4">Application Status Breakdown</h2>
          {totalApplications === 0 ? (
            <p className="text-muted-foreground">No applications yet</p>
          ) : (
            <div className="space-y-3">
              {Object.entries(statusCounts).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span className="capitalize">{status}</span>
                  </div>
                  <span className="font-semibold">{String(count)}</span>
                </div>
              ))}
              {shortlistedApplications > 0 && (
                <div className="pt-3 border-t">
                  <p className="text-sm text-muted-foreground">
                    <TrendingUp className="h-4 w-4 inline mr-1" />
                    {shortlistedApplications} candidates in final stages
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
        <div className="border rounded-lg p-6 bg-card">
          <h2 className="text-xl font-semibold mb-4">Top Performing Jobs</h2>
          {topJobs.length === 0 ? (
            <p className="text-muted-foreground">No jobs posted yet</p>
          ) : (
            <div className="space-y-3">
              {topJobs.map((job: any, idx: number) => (
                <div key={job._id} className="flex items-start justify-between pb-3 border-b last:border-b-0">
                  <div className="flex-1">
                    <p className="font-semibold text-sm line-clamp-1">{job.title}</p>
                    <p className="text-xs text-muted-foreground capitalize">{job.jobType}</p>
                  </div>
                  <div className="text-right ml-2">
                    <p className="font-bold text-primary">{job.applicationCount || 0}</p>
                    <p className="text-xs text-muted-foreground">applicants</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
