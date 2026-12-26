import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Trash2, Eye, MapPin, Briefcase, DollarSign, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { formatDistanceToNow } from 'date-fns';

export default function AdminJobsPage() {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: async () => {
      const response = await api.get('/jobs?limit=50');
      return response.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (jobId: string) => {
      await api.delete(`/admin/jobs/${jobId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-jobs'] });
      toast.success('Job deleted successfully');
    },
    onError: () => {
      toast.error('Failed to delete job');
    },
  });

  const handleDelete = (jobId: string, jobTitle: string) => {
    if (confirm(`Are you sure you want to delete "${jobTitle}"? This action cannot be undone.`)) {
      deleteMutation.mutate(jobId);
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Manage Jobs</h1>
        <div className="text-center py-12 text-red-600">
          Failed to load jobs. Please try again later.
        </div>
      </div>
    );
  }

  const jobs = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Manage Jobs</h1>
        <div className="text-sm text-muted-foreground">
          {pagination?.total || jobs.length} total jobs
        </div>
      </div>

      {/* Jobs Data Table */}
      {jobs.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="font-medium">No jobs found</p>
          <p className="text-sm mt-1">There are no job postings in the system yet.</p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-gray-700/50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Job Title & Company
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Category / Location
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Status
                  </th>
                  <th className="py-3 px-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {jobs.map((job: any, idx: number) => (
                  <tr 
                    key={job._id} 
                    className={`hover:bg-slate-50/80 dark:hover:bg-gray-700/30 transition ${
                      idx !== jobs.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    {/* Job Title & Company Column */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-foreground truncate">{job.title}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {job.employer?.companyName || 'Unknown Company'}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category / Location Column */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Briefcase className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="capitalize truncate">{job.jobType}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="truncate">{job.location?.city || 'Remote'}</span>
                        </div>
                      </div>
                    </td>

                    {/* Status Column */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1.5">
                        <span className={`inline-flex items-center w-fit text-xs px-2.5 py-1 rounded-full font-medium ${
                          job.status === 'active' 
                            ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' 
                            : job.status === 'closed'
                            ? 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-400'
                            : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                        }`}>
                          {job.status}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {job.applicationCount || 0} applications
                        </span>
                      </div>
                    </td>

                    {/* Actions Column */}
                    <td className="py-3 px-4">
                      <div className="flex gap-2 justify-end">
                        <Link
                          to={`/jobs/${job._id}`}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-border rounded-lg hover:bg-accent transition text-xs font-medium"
                          title="View job details"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>View</span>
                        </Link>
                        <button
                          onClick={() => handleDelete(job._id, job.title)}
                          disabled={deleteMutation.isPending}
                          className="inline-flex items-center gap-1 px-3 py-1.5 border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition disabled:opacity-50 text-xs font-medium"
                          title="Delete job"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
