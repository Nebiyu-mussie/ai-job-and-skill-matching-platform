import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Trash2, Eye, MapPin, Briefcase, FileText, TrendingUp, Search, ChevronDown } from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useState, useMemo } from 'react';

export default function AdminJobsPage() {
  const queryClient = useQueryClient();
  
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [jobTypeFilter, setJobTypeFilter] = useState<string>('');
  const [page, setPage] = useState(1);
  const itemsPerPage = 10;

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-jobs'],
    queryFn: async () => {
      const response = await api.get('/admin/jobs'); // Use admin endpoint to get all jobs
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

  // Prepare data for filtering and display - must be before any early returns
  const allJobs = Array.isArray(data?.data) ? data.data : [];

  // Client-side filtering
  const filteredJobs = useMemo(() => {
    let filtered = [...allJobs];

    // Search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter((job: any) => 
        job.title?.toLowerCase().includes(searchLower) ||
        job.employer?.companyName?.toLowerCase().includes(searchLower) ||
        job.location?.city?.toLowerCase().includes(searchLower) ||
        job.location?.country?.toLowerCase().includes(searchLower)
      );
    }

    // Status filter
    if (statusFilter) {
      filtered = filtered.filter((job: any) => job.status === statusFilter);
    }

    // Job type filter
    if (jobTypeFilter) {
      filtered = filtered.filter((job: any) => job.jobType === jobTypeFilter);
    }

    return filtered;
  }, [allJobs, searchTerm, statusFilter, jobTypeFilter]);

  // Pagination
  const totalItems = filteredJobs.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const startIndex = (page - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedJobs = filteredJobs.slice(startIndex, endIndex);

  // Calculate KPIs
  const totalJobs = allJobs.length;
  const activeJobs = allJobs.filter((j: any) => j.status === 'active').length;
  const totalApplications = allJobs.reduce((sum: number, j: any) => sum + (j.applicationCount || 0), 0);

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

  // Reset page when filters change
  const handleFilterChange = (filterSetter: (value: string) => void, value: string) => {
    filterSetter(value);
    setPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">Manage Jobs</h1>
        <p className="text-sm text-muted-foreground mt-1.5">View and manage all job postings across the platform</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Jobs</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{totalJobs}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
              <Briefcase className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active Jobs</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{activeJobs}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Applications</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{totalApplications}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
              <FileText className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <button
            onClick={() => handleFilterChange(setStatusFilter, '')}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              statusFilter === ''
                ? 'bg-brand-600 text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            All
          </button>
          <button
            onClick={() => handleFilterChange(setStatusFilter, 'active')}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              statusFilter === 'active'
                ? 'bg-brand-600 text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Active
          </button>
          <button
            onClick={() => handleFilterChange(setStatusFilter, 'closed')}
            className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
              statusFilter === 'closed'
                ? 'bg-brand-600 text-white'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            Closed
          </button>
        </div>

        {/* Search & Job Type Filter */}
        <div className="flex flex-col sm:flex-row gap-3">
          {/* Search Bar */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search by job title, company, or location..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(1);
              }}
              className="w-full pl-9 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>

          {/* Job Type Filter */}
          <div className="relative min-w-[180px]">
            <select
              value={jobTypeFilter}
              onChange={(e) => handleFilterChange(setJobTypeFilter, e.target.value)}
              className="w-full appearance-none px-4 py-2 pr-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 bg-white dark:bg-gray-800"
            >
              <option value="">All Types</option>
              <option value="full-time">Full-time</option>
              <option value="part-time">Part-time</option>
              <option value="contract">Contract</option>
              <option value="internship">Internship</option>
              <option value="remote">Remote</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Jobs Data Table */}
      {paginatedJobs.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground bg-white dark:bg-gray-800 rounded-xl border border-border">
          <Briefcase className="h-12 w-12 mx-auto mb-4 opacity-50" />
          <p className="font-medium">No jobs found</p>
          <p className="text-sm mt-1">
            {searchTerm || statusFilter || jobTypeFilter
              ? 'Try adjusting your search or filters'
              : 'There are no job postings in the system yet.'}
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-border overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Job Title & Company
                    </th>
                    <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      Type / Location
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
                  {paginatedJobs.map((job: any, idx: number) => (
                    <tr 
                      key={job._id} 
                      className={`hover:bg-slate-50/80 dark:hover:bg-gray-700/30 transition ${
                        idx !== paginatedJobs.length - 1 ? 'border-b border-border' : ''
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
                              {job.employer?.companyName || job.company?.name || 'Company'}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Type / Location Column */}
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
                          <span className={`inline-flex items-center gap-1.5 w-fit text-xs px-2.5 py-1 rounded-full font-medium border ${
                            job.status === 'active' 
                              ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 border-green-200 dark:border-green-800' 
                              : 'bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-400 border-gray-200 dark:border-gray-700'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${
                              job.status === 'active' ? 'bg-green-600 dark:bg-green-400' : 'bg-gray-500'
                            }`}></span>
                            {job.status === 'active' ? 'Active' : 'Closed'}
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
                            className="p-2 border border-border rounded-lg hover:bg-accent transition"
                            title="View job details"
                          >
                            <Eye className="h-4 w-4 text-primary" />
                          </Link>
                          <button
                            onClick={() => handleDelete(job._id, job.title)}
                            disabled={deleteMutation.isPending}
                            className="p-2 border border-border rounded-lg hover:bg-accent transition disabled:opacity-50"
                            title="Delete job"
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-slate-50/50 dark:bg-gray-700/30">
                <div className="text-sm text-muted-foreground">
                  Showing {startIndex + 1}–{Math.min(endIndex, totalItems)} of {totalItems} jobs
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(page - 1)}
                    disabled={page === 1}
                    className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent transition text-sm font-medium"
                  >
                    Previous
                  </button>
                  <span className="text-sm text-muted-foreground">
                    Page {page} of {totalPages}
                  </span>
                  <button
                    onClick={() => setPage(page + 1)}
                    disabled={page === totalPages}
                    className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent transition text-sm font-medium"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
