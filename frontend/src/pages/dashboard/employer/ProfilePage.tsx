import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Pencil, Building2 } from 'lucide-react';

export default function EmployerProfilePage() {
  const { user, hasHydrated } = useAuthStore();

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['employer-profile'],
    queryFn: async () => {
      const response = await api.get('/employers/profile');
      return response.data.data;
    },
    enabled: !!user && hasHydrated, // Wait for auth to be hydrated
    retry: 1, // Only retry once to avoid long loading on 404
  });

  // Show loading skeleton while:
  // 1. Auth hasn't hydrated yet
  // 2. Query is loading for the first time
  // 3. Query is fetching (refetch or initial fetch)
  if (!hasHydrated || isLoading || isFetching) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="h-9 w-64 bg-muted animate-pulse rounded" />
          <div className="h-10 w-32 bg-muted animate-pulse rounded-lg" />
        </div>

        <div className="border rounded-lg p-6 space-y-6">
          <div className="h-6 w-48 bg-muted animate-pulse rounded" />
          <div className="space-y-6">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i}>
                <div className="h-4 w-32 bg-muted animate-pulse rounded mb-2" />
                <div className="h-6 w-full bg-muted animate-pulse rounded" />
              </div>
            ))}
          </div>
        </div>

        <div className="border rounded-lg p-6">
          <div className="h-6 w-32 bg-muted animate-pulse rounded mb-4" />
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-5 w-full bg-muted animate-pulse rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Extract employer data from response - only show error if settled and no data
  const employer = data?.employer;

  // Only show "No employer profile found" if query has settled (not loading/fetching) and we have no data
  if (!employer && !isLoading && !isFetching) {
    return (
      <div className="max-w-4xl mx-auto p-6">
        <div className="border rounded-lg p-8 text-center">
          <Building2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground text-lg">No employer profile found.</p>
          <p className="text-sm text-muted-foreground mt-2">
            Please complete your company profile to get started.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Company Profile</h1>
        <Link
          to="/employer/settings"
          className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition-colors"
        >
          <Pencil className="w-4 h-4" />
          Edit Profile
        </Link>
      </div>

      <div className="border rounded-lg p-6">
        <h2 className="text-xl font-semibold mb-6">Company Information</h2>
        <div className="space-y-6">
          <div>
            <label className="text-sm font-medium text-muted-foreground">Company Name</label>
            <p className="text-lg">{employer.companyName || 'Not provided'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Industry</label>
            <p className="text-lg">{employer.industry || 'Not provided'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Company Size</label>
            <p className="text-lg capitalize">{employer.companySize || 'Not provided'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Website</label>
            <p className="text-lg">
              {employer.website ? (
                <a href={employer.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  {employer.website}
                </a>
              ) : (
                'Not provided'
              )}
            </p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Description</label>
            <p className="text-lg">{employer.description || 'Not provided'}</p>
          </div>
          <div>
            <label className="text-sm font-medium text-muted-foreground">Location</label>
            <p className="text-lg">
              {employer.location ? 
                `${employer.location.city || ''}${employer.location.region ? ', ' + employer.location.region : ''}, ${employer.location.country || ''}`.trim() 
                : 'Not provided'
              }
            </p>
          </div>
          {employer.founded && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Founded</label>
              <p className="text-lg">{employer.founded}</p>
            </div>
          )}
          <div>
            <label className="text-sm font-medium text-muted-foreground">Contact Email</label>
            <p className="text-lg">{employer.contactEmail || 'Not provided'}</p>
          </div>
          {employer.contactPhone && (
            <div>
              <label className="text-sm font-medium text-muted-foreground">Contact Phone</label>
              <p className="text-lg">{employer.contactPhone}</p>
            </div>
          )}
        </div>
      </div>

      {employer.benefits && employer.benefits.length > 0 && (
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Benefits</h2>
          <ul className="space-y-2">
            {employer.benefits.map((benefit: string, index: number) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-primary">•</span>
                <span>{benefit}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {(employer.socialLinks?.linkedIn || employer.socialLinks?.twitter || employer.socialLinks?.facebook) && (
        <div className="border rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4">Social Links</h2>
          <div className="space-y-2">
            {employer.socialLinks.linkedIn && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">LinkedIn</label>
                <p>
                  <a href={employer.socialLinks.linkedIn} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {employer.socialLinks.linkedIn}
                  </a>
                </p>
              </div>
            )}
            {employer.socialLinks.twitter && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Twitter</label>
                <p>
                  <a href={employer.socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {employer.socialLinks.twitter}
                  </a>
                </p>
              </div>
            )}
            {employer.socialLinks.facebook && (
              <div>
                <label className="text-sm font-medium text-muted-foreground">Facebook</label>
                <p>
                  <a href={employer.socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                    {employer.socialLinks.facebook}
                  </a>
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
