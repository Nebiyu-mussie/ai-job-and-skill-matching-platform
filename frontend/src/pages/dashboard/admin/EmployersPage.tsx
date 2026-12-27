import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { CheckCircle, XCircle, Building2, MapPin, Users, Eye, X, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { useState, useEffect } from 'react';

export default function AdminEmployersPage() {
  const [showAll, setShowAll] = useState(false);
  const [selectedEmployer, setSelectedEmployer] = useState<any>(null);
  const queryClient = useQueryClient();

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedEmployer(null);
      }
    };

    if (selectedEmployer) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedEmployer]);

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
      setSelectedEmployer(null);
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
      setSelectedEmployer(null);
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

  // Helper function to get company size with fallback
  const getCompanySize = (employer: any) => {
    return employer.companySize || employer.size || employer.company?.size || 'Not specified';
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

  // Calculate KPIs
  const totalEmployers = employers.length;
  const verifiedCount = employers.filter((e: any) => e.isVerified).length;
  const pendingCount = employers.filter((e: any) => !e.isVerified).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">Manage Employers</h1>
        <p className="text-sm text-muted-foreground mt-1.5">Review and verify employer accounts and company information</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Employers</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{totalEmployers}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
              <Building2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Verified</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{verifiedCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Pending Approval</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{pendingCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
              <XCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-end">
        <button
          onClick={() => setShowAll(!showAll)}
          className="px-4 py-2 border border-border rounded-lg hover:bg-accent transition text-sm font-medium"
        >
          {showAll ? 'Show Pending Only' : 'Show All Employers'}
        </button>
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
                          <span className="capitalize truncate">{getCompanySize(employer)}</span>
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
                      <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium border ${
                        employer.isVerified
                          ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                          : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
                      }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${
                          employer.isVerified ? 'bg-green-600 dark:bg-green-400' : 'bg-yellow-600 dark:bg-yellow-400'
                        }`}></span>
                        {employer.isVerified ? 'Verified' : 'Pending'}
                      </span>
                    </td>

                    {/* Actions Column */}
                    <td className="py-3 px-4">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedEmployer(employer)}
                          className="p-2 border border-border rounded-lg hover:bg-accent transition"
                          title="View details"
                        >
                          <Eye className="h-4 w-4 text-primary" />
                        </button>
                        {!employer.isVerified && (
                          <>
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
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Employer Details Modal */}
      {selectedEmployer && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedEmployer(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-border p-6 flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="w-14 h-14 rounded-lg bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white flex-shrink-0">
                  <Building2 className="h-7 w-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-foreground">
                    {selectedEmployer.companyName}
                  </h2>
                  <p className="text-muted-foreground text-sm mt-1">{selectedEmployer.industry}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium border ${
                      selectedEmployer.isVerified
                        ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800'
                        : 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-700 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        selectedEmployer.isVerified ? 'bg-green-600 dark:bg-green-400' : 'bg-yellow-600 dark:bg-yellow-400'
                      }`}></span>
                      {selectedEmployer.isVerified ? 'Verified' : 'Pending Verification'}
                    </span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedEmployer(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              <div>
                <h3 className="font-semibold text-lg mb-4">Company Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Location</p>
                      <p className="text-sm font-medium">
                        {selectedEmployer.location?.city || 'Not specified'}
                        {selectedEmployer.location?.country && `, ${selectedEmployer.location.country}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Users className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Company Size</p>
                      <p className="text-sm font-medium capitalize">{getCompanySize(selectedEmployer)}</p>
                    </div>
                  </div>
                  {selectedEmployer.website && (
                    <div className="flex items-start gap-2 sm:col-span-2">
                      <Globe className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-muted-foreground">Website</p>
                        <a 
                          href={selectedEmployer.website} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-sm font-medium text-primary hover:underline"
                        >
                          {selectedEmployer.website}
                        </a>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-2 sm:col-span-2">
                    <Building2 className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="text-sm text-muted-foreground">Active Jobs</p>
                      <p className="text-sm font-medium">{selectedEmployer.activeJobCount || 0} job postings</p>
                    </div>
                  </div>
                </div>
              </div>

              {selectedEmployer.description && (
                <div>
                  <h3 className="font-semibold text-sm text-muted-foreground mb-2">Company Description</h3>
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {selectedEmployer.description}
                  </p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-border p-6 flex gap-3">
              {!selectedEmployer.isVerified ? (
                <>
                  <button
                    onClick={() => handleVerify(selectedEmployer._id)}
                    disabled={verifyMutation.isPending}
                    className="flex-1 bg-green-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-green-700 transition disabled:opacity-50"
                  >
                    Approve Employer
                  </button>
                  <button
                    onClick={() => handleReject(selectedEmployer._id)}
                    disabled={rejectMutation.isPending}
                    className="flex-1 bg-red-600 text-white px-4 py-2.5 rounded-lg font-medium hover:bg-red-700 transition disabled:opacity-50"
                  >
                    Reject
                  </button>
                </>
              ) : null}
              <button
                onClick={() => setSelectedEmployer(null)}
                className={`px-6 py-2.5 border border-border rounded-lg hover:bg-accent transition font-medium ${
                  selectedEmployer.isVerified ? 'flex-1' : ''
                }`}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
