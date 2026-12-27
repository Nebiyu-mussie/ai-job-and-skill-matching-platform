import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Ban, CheckCircle, Search, Filter, Eye, X, MapPin, Calendar, Phone, Building2, Users, Globe, Briefcase, GraduationCap } from 'lucide-react';
import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';
import { useLocation } from 'react-router-dom';

export default function AdminUsersPage() {
  const location = useLocation();
  const queryClient = useQueryClient();
  
  // Check if we're on job-seekers route or if URL has role param
  const isJobSeekersPage = location.pathname === '/admin/job-seekers';
  const urlParams = new URLSearchParams(location.search);
  const urlRoleParam = urlParams.get('role');
  
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState(isJobSeekersPage ? 'jobseeker' : (urlRoleParam || ''));
  const [page, setPage] = useState(1);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Update roleFilter when route changes
  useEffect(() => {
    if (isJobSeekersPage) {
      setRoleFilter('jobseeker');
    } else if (urlRoleParam) {
      setRoleFilter(urlRoleParam);
    }
  }, [isJobSeekersPage, urlRoleParam]);

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedUser(null);
      }
    };

    if (selectedUser) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedUser]);

  const { data, isLoading, error } = useQuery({
    queryKey: ['admin-users', searchTerm, roleFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', '10');
      if (searchTerm) params.append('search', searchTerm);
      if (roleFilter) params.append('role', roleFilter);
      
      const response = await api.get(`/admin/users?${params.toString()}`);
      return response.data;
    },
  });

  const banMutation = useMutation({
    mutationFn: async ({ userId, reason }: { userId: string; reason: string }) => {
      await api.patch(`/admin/users/${userId}/ban`, { reason });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User banned successfully');
    },
    onError: () => {
      toast.error('Failed to ban user');
    },
  });

  const unbanMutation = useMutation({
    mutationFn: async (userId: string) => {
      await api.patch(`/admin/users/${userId}/unban`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User unbanned successfully');
    },
    onError: () => {
      toast.error('Failed to unban user');
    },
  });

  const handleBanToggle = (user: any) => {
    if (user.isBanned) {
      unbanMutation.mutate(user._id);
    } else {
      const reason = prompt('Enter reason for banning this user:');
      if (reason) {
        banMutation.mutate({ userId: user._id, reason });
      }
    }
  };

  if (isLoading) return <LoadingSpinner fullScreen />;

  if (error) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">Manage Users</h1>
        <div className="text-center py-12 text-red-600">
          Failed to load users. Please try again later.
        </div>
      </div>
    );
  }

  const users = data?.data || [];
  const pagination = data?.pagination;

  // Calculate KPIs
  const totalShown = users.length;
  const activeVerified = users.filter((u: any) => u.isEmailVerified && !u.isBanned).length;
  const bannedCount = users.filter((u: any) => u.isBanned).length;

  // Determine page title and subtitle based on context
  const getPageTitle = () => {
    if (isJobSeekersPage) return 'Manage Job Seekers';
    if (roleFilter === 'jobseeker') return 'Manage Job Seekers';
    if (roleFilter === 'employer') return 'Manage Employers';
    if (roleFilter === 'admin') return 'Manage Admins';
    return 'Manage All Users';
  };

  const getPageSubtitle = () => {
    if (isJobSeekersPage) return 'View and manage job seeker accounts, verification status, and access permissions';
    if (roleFilter === 'jobseeker') return 'View and manage job seeker accounts, verification status, and access permissions';
    if (roleFilter === 'employer') return 'View and manage employer accounts and company verifications';
    if (roleFilter === 'admin') return 'View and manage admin accounts and permissions';
    return 'View and manage all user accounts across the platform';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">{getPageTitle()}</h1>
        <p className="text-sm text-muted-foreground mt-1.5">{getPageSubtitle()}</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Total Shown</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{totalShown}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Active / Verified</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{activeVerified}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Banned</p>
              <p className="text-3xl font-bold text-foreground mt-2 tabular-nums">{bannedCount}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-red-100 dark:bg-red-900/30 flex items-center justify-center">
              <Ban className="w-5 h-5 text-red-600 dark:text-red-400" />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="space-y-4">
        {/* Role Filter Tabs - Hidden on /admin/job-seekers route */}
        {!isJobSeekersPage && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            <button
              onClick={() => {
                setRoleFilter('');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                roleFilter === ''
                  ? 'bg-brand-600 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              All Users
            </button>
            <button
              onClick={() => {
                setRoleFilter('jobseeker');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                roleFilter === 'jobseeker'
                  ? 'bg-brand-600 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Job Seekers
            </button>
            <button
              onClick={() => {
                setRoleFilter('employer');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                roleFilter === 'employer'
                  ? 'bg-brand-600 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Employers
            </button>
            <button
              onClick={() => {
                setRoleFilter('admin');
                setPage(1);
              }}
              className={`px-4 py-2 rounded-lg font-medium transition whitespace-nowrap ${
                roleFilter === 'admin'
                  ? 'bg-brand-600 text-white'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              Admins
            </button>
          </div>
        )}

        {/* Search Bar */}
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              setPage(1);
            }}
            className="w-full pl-9 pr-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>
      </div>

      {/* Users Data Table */}
      {users.length === 0 ? (
        <div className="text-center py-12 text-muted-foreground">
          No users found matching your criteria.
        </div>
      ) : (
        <div className="bg-white dark:bg-gray-800 rounded-xl border border-border overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 dark:bg-gray-700/50">
                <tr>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    User
                  </th>
                  <th className="py-3 px-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Role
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
                {users.map((user: any, idx: number) => (
                  <tr 
                    key={user._id} 
                    className={`hover:bg-slate-50/80 dark:hover:bg-gray-700/30 transition ${
                      idx !== users.length - 1 ? 'border-b border-border' : ''
                    }`}
                  >
                    {/* User Column */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative w-10 h-10 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white">
                          {user.profileImage ? (
                            <img src={user.profileImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-sm font-bold">{user.firstName?.[0]?.toUpperCase()}</span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-sm text-foreground truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                        </div>
                      </div>
                    </td>

                    {/* Role Column */}
                    <td className="py-3 px-4">
                      <span className="inline-flex items-center text-xs bg-brand-100 dark:bg-brand-900/30 text-brand-700 dark:text-brand-400 px-2.5 py-1 rounded-full font-medium capitalize">
                        {user.role}
                      </span>
                    </td>

                    {/* Status Column */}
                    <td className="py-3 px-4">
                      <div className="flex flex-col gap-1.5">
                        {user.isEmailVerified && (
                          <span className="inline-flex items-center gap-1.5 w-fit text-xs bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400 px-2.5 py-1 rounded-full font-medium border border-green-200 dark:border-green-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-green-600 dark:bg-green-400"></span>
                            Verified
                          </span>
                        )}
                        {user.isBanned && (
                          <span className="inline-flex items-center gap-1.5 w-fit text-xs bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 px-2.5 py-1 rounded-full font-medium border border-red-200 dark:border-red-800">
                            <span className="w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-400"></span>
                            Banned
                          </span>
                        )}
                        {!user.isActive && !user.isBanned && (
                          <span className="inline-flex items-center gap-1.5 w-fit text-xs bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-400 px-2.5 py-1 rounded-full font-medium border border-gray-200 dark:border-gray-700">
                            <span className="w-1.5 h-1.5 rounded-full bg-gray-500"></span>
                            Inactive
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Actions Column */}
                    <td className="py-3 px-4">
                      <div className="flex gap-2 justify-end">
                        <button
                          onClick={() => setSelectedUser(user)}
                          className="p-2 border border-border rounded-lg hover:bg-accent transition"
                          title="View details"
                        >
                          <Eye className="h-4 w-4 text-primary" />
                        </button>
                        {user.role !== 'admin' && (
                          <button
                            onClick={() => handleBanToggle(user)}
                            disabled={banMutation.isPending || unbanMutation.isPending}
                            className="p-2 border border-border rounded-lg hover:bg-accent transition disabled:opacity-50"
                            title={user.isBanned ? 'Unban user' : 'Ban user'}
                          >
                            {user.isBanned ? (
                              <CheckCircle className="h-4 w-4 text-green-600" />
                            ) : (
                              <Ban className="h-4 w-4 text-red-600" />
                            )}
                          </button>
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

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={!pagination.hasPrevPage}
            className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent transition"
          >
            Previous
          </button>
          <span className="text-sm text-muted-foreground">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={!pagination.hasNextPage}
            className="px-4 py-2 border border-border rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:bg-accent transition"
          >
            Next
          </button>
        </div>
      )}

      {/* User Details Modal */}
      {selectedUser && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedUser(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-border p-6 flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gradient-to-br from-brand-500 to-purple-600 flex items-center justify-center text-white">
                  {selectedUser.profileImage ? (
                    <img 
                      src={selectedUser.profileImage} 
                      alt="" 
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-2xl font-bold">
                      {selectedUser.firstName?.[0]?.toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-xl font-bold text-foreground">
                    {selectedUser.firstName} {selectedUser.lastName}
                  </h2>
                  <p className="text-muted-foreground text-sm">{selectedUser.email}</p>
                  <div className="flex items-center gap-2 mt-2 flex-wrap">
                    <span className={`text-xs px-2 py-1 rounded capitalize font-medium ${
                      selectedUser.role === 'admin' ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' :
                      selectedUser.role === 'employer' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' :
                      'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                    }`}>
                      {selectedUser.role}
                    </span>
                    {selectedUser.isBanned ? (
                      <span className="text-xs bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 px-2 py-1 rounded font-medium">
                        Banned
                      </span>
                    ) : (
                      <span className="text-xs bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 px-2 py-1 rounded font-medium">
                        Active
                      </span>
                    )}
                    {selectedUser.isEmailVerified && (
                      <span className="text-xs bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 px-2 py-1 rounded font-medium">
                        Email Verified
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={() => setSelectedUser(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Account Metadata */}
              <div>
                <h3 className="font-semibold text-lg mb-3">Account Information</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {selectedUser.createdAt && (
                    <div className="flex items-start gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-muted-foreground">Registered</p>
                        <p className="text-sm font-medium">
                          {formatDistanceToNow(new Date(selectedUser.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                    </div>
                  )}
                  {selectedUser.location?.city && (
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-muted-foreground">Location</p>
                        <p className="text-sm font-medium">
                          {selectedUser.location.city}
                          {selectedUser.location.country && `, ${selectedUser.location.country}`}
                        </p>
                      </div>
                    </div>
                  )}
                  {selectedUser.phone && (
                    <div className="flex items-start gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="text-sm text-muted-foreground">Phone</p>
                        <p className="text-sm font-medium">{selectedUser.phone}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Employer-specific details */}
              {selectedUser.role === 'employer' && selectedUser.employer && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Company Information</h3>
                  <div className="space-y-4">
                    {selectedUser.employer.companyName && (
                      <div className="flex items-start gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">Company Name</p>
                          <p className="text-sm font-medium">{selectedUser.employer.companyName}</p>
                        </div>
                      </div>
                    )}
                    {selectedUser.employer.industry && (
                      <div className="flex items-start gap-2">
                        <Briefcase className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">Industry</p>
                          <p className="text-sm font-medium">{selectedUser.employer.industry}</p>
                        </div>
                      </div>
                    )}
                    {selectedUser.employer.website && (
                      <div className="flex items-start gap-2">
                        <Globe className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">Website</p>
                          <a 
                            href={selectedUser.employer.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-sm font-medium text-primary hover:underline"
                          >
                            {selectedUser.employer.website}
                          </a>
                        </div>
                      </div>
                    )}
                    {selectedUser.employer.companySize && (
                      <div className="flex items-start gap-2">
                        <Users className="h-4 w-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-muted-foreground">Company Size</p>
                          <p className="text-sm font-medium">{selectedUser.employer.companySize}</p>
                        </div>
                      </div>
                    )}
                    {selectedUser.employer.description ? (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Company Description</p>
                        <p className="text-sm text-foreground whitespace-pre-wrap">
                          {selectedUser.employer.description}
                        </p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-muted-foreground mb-1">Company Description</p>
                        <p className="text-sm text-muted-foreground italic">Not provided</p>
                      </div>
                    )}
                    <div className="flex items-start gap-2">
                      <CheckCircle className={`h-4 w-4 mt-0.5 flex-shrink-0 ${
                        selectedUser.employer.isVerified ? 'text-green-600' : 'text-gray-400'
                      }`} />
                      <div>
                        <p className="text-sm text-muted-foreground">Verification Status</p>
                        <p className={`text-sm font-medium ${
                          selectedUser.employer.isVerified ? 'text-green-600' : 'text-muted-foreground'
                        }`}>
                          {selectedUser.employer.isVerified ? 'Verified' : 'Not Verified'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Job Seeker-specific details */}
              {selectedUser.role === 'jobseeker' && (
                <div className="space-y-6">
                  {/* Headline/Bio */}
                  {selectedUser.headline || selectedUser.bio ? (
                    <div>
                      <h3 className="font-semibold text-lg mb-3">Profile</h3>
                      {selectedUser.headline && (
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground mb-1">Headline</p>
                          <p className="text-sm font-medium">{selectedUser.headline}</p>
                        </div>
                      )}
                      {selectedUser.bio && (
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Bio</p>
                          <p className="text-sm text-foreground whitespace-pre-wrap">{selectedUser.bio}</p>
                        </div>
                      )}
                    </div>
                  ) : null}

                  {/* Skills */}
                  {selectedUser.skills && selectedUser.skills.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3">
                        Skills ({selectedUser.skills.length})
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {selectedUser.skills.map((skill: any, idx: number) => (
                          <span 
                            key={idx} 
                            className="bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm font-medium"
                          >
                            {skill.name || skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Work Experience Summary */}
                  {selectedUser.experience && selectedUser.experience.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <Briefcase className="h-5 w-5 text-primary" />
                        Work Experience ({selectedUser.experience.length})
                      </h3>
                      <div className="space-y-3">
                        {selectedUser.experience.slice(0, 3).map((exp: any, idx: number) => (
                          <div key={idx} className="p-3 bg-muted/50 rounded-lg">
                            <p className="font-medium text-sm">{exp.role || exp.title || 'Position'}</p>
                            <p className="text-sm text-muted-foreground">{exp.company || 'Company'}</p>
                            {exp.duration && (
                              <p className="text-xs text-muted-foreground mt-1">{exp.duration}</p>
                            )}
                          </div>
                        ))}
                        {selectedUser.experience.length > 3 && (
                          <p className="text-sm text-muted-foreground italic">
                            +{selectedUser.experience.length - 3} more
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Education Summary */}
                  {selectedUser.education && selectedUser.education.length > 0 && (
                    <div>
                      <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-primary" />
                        Education ({selectedUser.education.length})
                      </h3>
                      <div className="space-y-3">
                        {selectedUser.education.slice(0, 3).map((edu: any, idx: number) => (
                          <div key={idx} className="p-3 bg-muted/50 rounded-lg">
                            <p className="font-medium text-sm">{edu.degree || 'Degree'}</p>
                            <p className="text-sm text-muted-foreground">
                              {edu.institution || edu.school || 'Institution'}
                            </p>
                            {edu.year && (
                              <p className="text-xs text-muted-foreground mt-1">{edu.year}</p>
                            )}
                          </div>
                        ))}
                        {selectedUser.education.length > 3 && (
                          <p className="text-sm text-muted-foreground italic">
                            +{selectedUser.education.length - 3} more
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Ban Reason (if banned) */}
              {selectedUser.isBanned && selectedUser.banReason && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm font-semibold text-red-900 dark:text-red-200 mb-1">Ban Reason</p>
                  <p className="text-sm text-red-800 dark:text-red-300">{selectedUser.banReason}</p>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-border p-6 flex gap-3">
              {selectedUser.role !== 'admin' && (
                <button
                  onClick={() => {
                    handleBanToggle(selectedUser);
                    setSelectedUser(null);
                  }}
                  disabled={banMutation.isPending || unbanMutation.isPending}
                  className={`flex-1 px-4 py-2 rounded-lg font-medium transition disabled:opacity-50 ${
                    selectedUser.isBanned
                      ? 'bg-green-600 text-white hover:bg-green-700'
                      : 'bg-red-600 text-white hover:bg-red-700'
                  }`}
                >
                  {selectedUser.isBanned ? 'Unban User' : 'Ban User'}
                </button>
              )}
              <button
                onClick={() => setSelectedUser(null)}
                className="px-6 py-2 border border-border rounded-lg hover:bg-accent transition"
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
