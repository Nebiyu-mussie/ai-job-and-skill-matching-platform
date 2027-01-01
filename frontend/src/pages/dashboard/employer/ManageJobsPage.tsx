import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Link } from 'react-router-dom';
import { Plus, Edit, Eye, Pause, CheckCircle, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function ManageJobsPage() {
  const queryClient = useQueryClient();
  const [deleteJobId, setDeleteJobId] = useState<string | null>(null);

  const { data: jobs, isLoading } = useQuery({
    queryKey: ['employer-jobs'],
    queryFn: async () => {
      const response = await api.get('/jobs/employer/my-jobs');
      console.log('Manage Jobs Response:', response.data);
      return response.data.data; // This is the jobs array directly
    },
  });

  // Mutation to update job status
  const updateStatusMutation = useMutation({
    mutationFn: async ({ jobId, status }: { jobId: string; status: string }) => {
      const response = await api.patch(`/jobs/${jobId}/status`, { status });
      return response.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['employer-jobs'] });
      const statusLabel = variables.status === 'paused' ? 'paused' : 'closed';
      toast.success(`Job ${statusLabel} successfully`);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update job status');
    },
  });

  // Mutation to delete job
  const deleteJobMutation = useMutation({
    mutationFn: async (jobId: string) => {
      const response = await api.delete(`/jobs/${jobId}`);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employer-jobs'] });
      toast.success('Job deleted successfully');
      setDeleteJobId(null);
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete job');
      setDeleteJobId(null);
    },
  });

  const handleStatusChange = (jobId: string, newStatus: string) => {
    updateStatusMutation.mutate({ jobId, status: newStatus });
  };

  const handleDelete = (jobId: string) => {
    setDeleteJobId(jobId);
  };

  const confirmDelete = () => {
    if (deleteJobId) {
      deleteJobMutation.mutate(deleteJobId);
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;

  const jobsList = jobs || [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Manage Jobs</h1>
        <Link
          to="/employer/post-job"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90"
        >
          <Plus className="h-5 w-5" />
          Post New Job
        </Link>
      </div>

      {jobsList.length === 0 ? (
        <div className="text-center py-12 bg-white dark:bg-gray-800 border border-border rounded-lg">
          <div className="max-w-md mx-auto">
            <h3 className="text-xl font-semibold mb-2">No jobs posted yet</h3>
            <p className="text-muted-foreground mb-6">
              Start by posting your first job to find the perfect candidates.
            </p>
            <Link
              to="/employer/post-job"
              className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90"
            >
              <Plus className="h-5 w-5" />
              Post Your First Job
            </Link>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {jobsList.map((job: any) => (
            <div key={job._id} className="border border-border rounded-lg p-6 hover:shadow-lg transition bg-white dark:bg-gray-800">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-semibold mb-2 text-foreground">{job.title}</h3>
                  <p className="text-sm text-muted-foreground mb-3">
                    {job.location?.city}, {job.location?.country}
                  </p>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-2 py-1 rounded">
                      {job.jobType}
                    </span>
                    <span className="text-foreground">{job.applicationCount || 0} Applications</span>
                    <span className={job.status === 'active' ? 'text-green-600 dark:text-green-400' : 'text-gray-600 dark:text-gray-400'}>
                      {job.status}
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Link
                    to={`/jobs/${job._id}`}
                    className="p-2 border border-border rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                    title="View Job"
                  >
                    <Eye className="h-5 w-5 text-foreground" />
                  </Link>
                  <Link
                    to={`/employer/jobs/${job._id}/edit`}
                    className="p-2 border border-border rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                    title="Edit Job"
                  >
                    <Edit className="h-5 w-5 text-foreground" />
                  </Link>
                  {job.status === 'active' && (
                    <button
                      onClick={() => handleStatusChange(job._id, 'paused')}
                      className="p-2 border border-border rounded hover:bg-yellow-50 dark:hover:bg-yellow-900/20"
                      title="Pause Job"
                      disabled={updateStatusMutation.isPending}
                    >
                      <Pause className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                    </button>
                  )}
                  {job.status === 'active' && (
                    <button
                      onClick={() => handleStatusChange(job._id, 'closed')}
                      className="p-2 border border-border rounded hover:bg-green-50 dark:hover:bg-green-900/20"
                      title="Close Job"
                      disabled={updateStatusMutation.isPending}
                    >
                      <CheckCircle className="h-5 w-5 text-green-600 dark:text-green-400" />
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(job._id)}
                    className="p-2 border border-border rounded hover:bg-red-50 dark:hover:bg-red-900/20"
                    title="Delete Job"
                    disabled={deleteJobMutation.isPending}
                  >
                    <Trash2 className="h-5 w-5 text-red-600 dark:text-red-400" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteJobId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Confirm Job Deletion</h3>
            <p className="text-muted-foreground mb-6">
              Are you sure you want to delete this job? This action cannot be undone and will remove all associated applications.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteJobId(null)}
                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent"
                disabled={deleteJobMutation.isPending}
              >
                Cancel
              </button>
              <button
                onClick={confirmDelete}
                disabled={deleteJobMutation.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleteJobMutation.isPending ? 'Deleting...' : 'Delete Job'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
