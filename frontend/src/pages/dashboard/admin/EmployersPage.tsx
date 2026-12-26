import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { CheckCircle, XCircle, Building2, MapPin, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState } from 'react';

export default function AdminEmployersPage() {
  const [showAll, setShowAll] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-employers', showAll],
    queryFn: async () => {
      const endpoint = showAll ? '/employers' : '/admin/employers/pending';
      const response = await api.get(endpoint);
      return response.data;
    },
  });

  const verifyMutation = useMutation({
    mutationFn: async (employerId: string) => {
      await api.patch(`/admin/employers/${employerId}/verify`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-employers'] });
      toast.success('Employer verified successfully');
    },
    onError: () => {
      toast.error('Failed to verify employer');
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ employerId, reason }: { employerId: string; reason: string }) => {
      await api.patch(`/admin/employers/${employerId}/reject`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-employers'] });
      toast.success('Employer verification rejected');
    },
    onError: () => {
      toast.error('Failed to reject employer');
    },
  });

  const handleVerify = (employerId: string) => {
    if (confirm('Are you sure you want to verify this employer?')) {
      verifyMutation.mutate(employerId);
    }
  };

  const handleReject = (employerId: string) => {
    const reason = prompt('Enter reason for rejection:');
    if (reason) {
      rejectMutation.mutate({ employerId, reason });
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Manage Employers</h1>
        <div className="text-center py-12 text-red-600">
          Failed to load employers. Please try again later.
        </div>
      </div>
    );
  }

  const employers = data?.data || [];
  const pagination = data?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Manage Employers</h1>
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
          <button
            onClick={() => setShowAll(!showAll)}
            className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition w-full sm:w-auto"
          >
            {showAll ? 'Show Pending Only' : 'Show All Employers'}
          </button>
          <div className="text-sm text-muted-foreground">
            {pagination?.total || employers.length} {showAll ? 'total' : 'pending'}
          </div>
        </div>
      </div>

      {/* Employers Data Table */}
      {employers.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          <Building2 className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="font-medium">No {showAll ? 'employers' : 'pending verifications'} found</p>
          <p className="text-sm mt-1">
            {showAll ? 'There are no employers in the system yet.' : 'All employers have been verified!'}
          </p>
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-gray-700/50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Company
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Location & Size
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Jobs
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
                {employers.map((employer: any, idx: number) => (
                  <tr 
                    key={employer._id} 
                    className={`hover:bg-slate-50/80 dark:hover:bg-gray-700/30 transition ${
                      idx !== employers.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    {/* Company Column */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0">
                          <Building2 className="h-5 w-5" />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-foreground truncate">{employer.companyName}</p>
                          <p className="text-xs text-muted-foreground truncate">{employer.industry}</p>
                        </div>
                      </div>
                    </td>

                    {/* Location & Size Column */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <MapPin className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="truncate">{employer.location?.city || 'N/A'}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Users className="h-3.5 w-3.5 flex-shrink-0" />
                          <span className="capitalize truncate">{employer.companySize || 'N/A'}</span>
                        </div>
                      </div>
                    </td>

                    {/* Jobs Column */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center text-xs bg-muted text-muted-foreground px-2.5 py-1 rounded-full font-medium">
                        {employer.activeJobCount || 0} active
                      </span>
                    </td>

                    {/* Status Column */}
                    <td className="py-3 px-4">
                      <span className={`inline-flex items-center text-xs px-2.5 py-1 rounded-full font-medium ${
                        employer.isVerified
                          ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                          : 'bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400'
                      }`}>
                        {employer.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>

                    {/* Actions Column */}
                    <td className="py-3 px-4">
                      {!employer.isVerified ? (
                        <div className="flex gap-2 justify-end">
                          <button
                            onClick={() => handleVerify(employer._id)}
                            disabled={verifyMutation.isPending}
                            className="inline-flex items-center gap-1 bg-green-600 text-white px-3 py-1.5 rounded-lg hover:bg-green-700 transition disabled:opacity-50 text-xs font-medium"
                          >
                            <CheckCircle className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </button>
                          <button
                            onClick={() => handleReject(employer._id)}
                            disabled={rejectMutation.isPending}
                            className="inline-flex items-center gap-1 bg-red-600 text-white px-3 py-1.5 rounded-lg hover:bg-red-700 transition disabled:opacity-50 text-xs font-medium"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Reject</span>
                          </button>
                        </div>
                      ) : (
                        <div className="flex justify-end">
                          <span className="text-xs text-muted-foreground italic">No actions</span>
                        </div>
                      )}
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
