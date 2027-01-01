import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import api from '@/lib/api';
import { Briefcase, Users, FileText, TrendingUp, AlertCircle, LogIn, CheckCircle, Clock, XCircle, Building2 } from 'lucide-react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useAuthStore } from '@/store/authStore';

export default function EmployerDashboard() {
  const navigate = useNavigate();
  const { logout, hasHydrated } = useAuthStore();
  
  const { data: stats, isLoading, isError, error } = useQuery({
    queryKey: ['employer-stats'],
    queryFn: async () => {
      try {
        const response = await api.get('/analytics/employer');
        return response.data.data;
      } catch (err: any) {
        // If it's a 401 error, log out and redirect
        if (err?.response?.status === 401) {
          console.error('401 Unauthorized on employer dashboard');
          logout();
          navigate('/login', { replace: true });
          throw new Error('Session expired. Please log in again.');
        }
        throw err;
      }
    },
    retry: (failureCount, error: any) => {
      // Don't retry on 401 errors
      if (error?.response?.status === 401) {
        return false;
      }
      // Retry other errors up to 2 times
      return failureCount < 2;
    },
    refetchOnWindowFocus: false,
    // Set a stale time to avoid unnecessary refetches
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Fetch employer profile for verification status
  const { data: employerProfile, isLoading: profileLoading } = useQuery({
    queryKey: ['employer-profile'],
    queryFn: async () => {
      const response = await api.get('/employers/profile');
      return response.data.data.employer;
    },
    staleTime: 5 * 60 * 1000,
  });

  // Handle auth errors by redirecting to login
  useEffect(() => {
    if (isError && error) {
      const errorMessage = (error as any)?.message || '';
      const is401 = (error as any)?.response?.status === 401 || 
                    errorMessage.includes('Session expired') ||
                    errorMessage.includes('Unauthorized');
      
      if (is401) {
        console.log('Auth error detected, redirecting to login...');
        logout();
        navigate('/login', { replace: true });
      }
    }
  }, [isError, error, logout, navigate]);

  if (isLoading) return <LoadingSpinner fullScreen />;

  if (isError) {
    const errorMessage = (error as any)?.message || 'Unable to fetch analytics data';
    const statusCode = (error as any)?.response?.status;
    const is401 = statusCode === 401 || 
                  errorMessage.includes('Session expired') ||
                  errorMessage.includes('Unauthorized');
    const is404 = statusCode === 404;

    // Handle 404 - New employer without company profile
    if (is404) {
      return (
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="max-w-md w-full bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center shadow-sm">
            <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mx-auto mb-4">
              <Building2 className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Complete Your Company Profile</h3>
            <p className="text-muted-foreground mb-6">
              Welcome! To get started with posting jobs and managing applications, please complete your company profile first.
            </p>
            <button
              onClick={() => navigate('/employer/profile')}
              className="w-full px-6 py-2.5 bg-primary text-white rounded-lg hover:bg-primary/90 transition-colors font-medium"
            >
              Set Up Company Profile
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          {is401 ? (
            <>
              <LogIn className="h-12 w-12 text-amber-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Session Expired</h3>
              <p className="text-muted-foreground mb-4">
                Your session has expired. Please log in again.
              </p>
              <button
                onClick={() => navigate('/login', { replace: true })}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
              >
                Go to Login
              </button>
            </>
          ) : (
            <>
              <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Failed to Load Dashboard</h3>
              <p className="text-muted-foreground mb-4">
                {errorMessage}
              </p>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90"
              >
                Retry
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  const statCards = [
    { 
      icon: Briefcase, 
      label: 'Active Jobs', 
      value: stats?.activeJobs || 0, 
      color: 'text-blue-500' 
    },
    { 
      icon: FileText, 
      label: 'Total Applications', 
      value: stats?.totalApplications || 0, 
      color: 'text-green-500' 
    },
    { 
      icon: Users, 
      label: 'Avg Match Score', 
      value: stats?.avgMatchScore ? `${stats.avgMatchScore}%` : '0%', 
      color: 'text-purple-500' 
    },
    { 
      icon: TrendingUp, 
      label: 'Profile Views', 
      value: stats?.totalViews || 0, 
      color: 'text-orange-500' 
    },
  ];

  // Convert applicationsByStatus object to array for rendering
  const statusArray = stats?.applicationsByStatus 
    ? Object.entries(stats.applicationsByStatus).map(([status, count]) => ({
        _id: status,
        count: count
      }))
    : [];

  // Determine verification status (fallback to isVerified for older records)
  const verificationStatus = employerProfile?.verificationStatus || (employerProfile?.isVerified ? 'verified' : 'pending');
  const rejectionReason = employerProfile?.rejectionReason;

  // Render verification status banner
  const renderVerificationBanner = () => {
    // Don't render banner while profile is still loading or auth hasn't hydrated yet
    if (profileLoading || !hasHydrated) {
      return null;
    }

    // Don't render if no employer profile exists yet
    if (!employerProfile) {
      return null;
    }

    if (verificationStatus === 'verified') {
      return (
        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4 flex items-start gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-green-900 dark:text-green-100">Verified Employer</p>
            <p className="text-sm text-green-700 dark:text-green-300 mt-1">
              Your company is verified. You can post unlimited jobs and access all platform features.
            </p>
          </div>
        </div>
      );
    }

    if (verificationStatus === 'rejected') {
      return (
        <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 flex items-start gap-3">
          <XCircle className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="font-semibold text-red-900 dark:text-red-100">Verification Not Approved</p>
            <p className="text-sm text-red-700 dark:text-red-300 mt-1">
              Reason: {rejectionReason || 'Verification requirements not met'}. Please update your company profile or contact support.
            </p>
          </div>
        </div>
      );
    }

    // Default: pending
    return (
      <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 flex items-start gap-3">
        <Clock className="w-5 h-5 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
        <div className="flex-1">
          <p className="font-semibold text-amber-900 dark:text-amber-100">Pending Verification</p>
          <p className="text-sm text-amber-700 dark:text-amber-300 mt-1">
            Your company profile is under review. You can post up to 2 jobs while pending verification.
          </p>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold">Employer Dashboard</h1>

      {/* Verification Status Banner - Only shown after profile loads */}
      {renderVerificationBanner()}

      <div className="grid md:grid-cols-4 gap-6">
        {statCards.map((stat, idx) => (
          <div key={idx} className="border rounded-lg p-6 hover:shadow-lg transition">
            <div className="flex items-center justify-between mb-4">
              <stat.icon className={`h-8 w-8 ${stat.color}`} />
            </div>
            <p className="text-3xl font-bold mb-1">{stat.value}</p>
            <p className="text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Applications by Status</h2>
          {statusArray.length > 0 ? (
            <div className="space-y-2">
              {statusArray.map((status: any) => (
                <div key={status._id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="capitalize text-sm">{status._id}</span>
                  <span className="font-semibold">{status.count}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No applications yet</p>
          )}
        </div>
        
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Top Performing Jobs</h2>
          {stats?.topPerformingJobs && stats.topPerformingJobs.length > 0 ? (
            <div className="space-y-2">
              {stats.topPerformingJobs.map((job: any) => (
                <div key={job._id} className="flex items-center justify-between py-2 border-b last:border-0">
                  <span className="text-sm truncate flex-1">{job.title}</span>
                  <span className="font-semibold ml-2">{job.applicationCount || 0} apps</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No job data yet</p>
          )}
        </div>
      </div>
    </div>
  );
}
