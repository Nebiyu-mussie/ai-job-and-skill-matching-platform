import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Search, Briefcase, MapPin, User as UserIcon, Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function CandidatesPage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [skillsFilter, setSkillsFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');

  const { data, isLoading } = useQuery({
    queryKey: ['talent-pool', searchTerm, skillsFilter, locationFilter],
    queryFn: async () => {
      const response = await api.get('/users/candidates/search', {
        params: { 
          search: searchTerm || undefined,
          skills: skillsFilter || undefined,
          location: locationFilter || undefined,
          limit: 50,
        },
      });
      return response.data;
    },
  });

  // Extract candidates array with fallback
  const candidates = data?.data || [];

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Talent Pool</h1>
        <p className="text-muted-foreground mt-1">
          Search and connect with {data?.pagination?.total || 0} qualified candidate{data?.pagination?.total !== 1 ? 's' : ''} in Ethiopia
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, title, or bio..."
            className="input-field w-full pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <input
          type="text"
          placeholder="Filter by skills (comma-separated)"
          className="input-field"
          value={skillsFilter}
          onChange={(e) => setSkillsFilter(e.target.value)}
        />
        <input
          type="text"
          placeholder="Location (e.g., Addis Ababa)"
          className="input-field md:col-span-2"
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
        />
      </div>

      {candidates.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-lg">
          <UserIcon className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold mb-2">
            {searchTerm || skillsFilter || locationFilter ? 'No matching candidates found' : 'No candidates available'}
          </h3>
          <p className="text-muted-foreground mb-4">
            {searchTerm || skillsFilter || locationFilter 
              ? 'Try adjusting your search or filters'
              : 'The talent pool will show qualified job seekers with parsed resumes'}
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {candidates.map((candidate: any) => {
            const totalExperience = candidate.experience?.length || 0;
            const totalEducation = candidate.education?.length || 0;
            
            return (
              <div
                key={candidate._id}
                className="card p-6 hover:shadow-lg transition hover:border-primary"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 flex items-center justify-center">
                    {candidate.profileImage ? (
                      <img 
                        src={candidate.profileImage} 
                        alt="" 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <span className="text-2xl font-bold text-gray-600">
                        {candidate.firstName?.[0]}{candidate.lastName?.[0]}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold truncate">
                      {candidate.firstName} {candidate.lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {candidate.headline || 'Job Seeker'}
                    </p>
                    {candidate.location?.city && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3" />
                        <span>{candidate.location.city}</span>
                      </div>
                    )}
                  </div>
                </div>
                
                {candidate.bio && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {candidate.bio}
                  </p>
                )}
                
                <div className="flex gap-4 text-xs text-muted-foreground mb-3">
                  <span>
                    <strong>{totalExperience}</strong> role{totalExperience !== 1 ? 's' : ''}
                  </span>
                  <span>
                    <strong>{totalEducation}</strong> degree{totalEducation !== 1 ? 's' : ''}
                  </span>
                  <span>
                    <strong>{candidate.skills?.length || 0}</strong> skill{candidate.skills?.length !== 1 ? 's' : ''}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {candidate.skills?.slice(0, 5).map((skill: any, idx: number) => (
                    <span 
                      key={idx} 
                      className="text-xs bg-secondary px-2 py-1 rounded"
                    >
                      {skill.name}
                    </span>
                  ))}
                  {candidate.skills?.length > 5 && (
                    <span className="text-xs text-muted-foreground px-2 py-1">
                      +{candidate.skills.length - 5}
                    </span>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <Link
                    to={`/profile/${candidate._id}`}
                    className="btn-secondary text-xs flex-1 py-2"
                  >
                    View Profile
                  </Link>
                  <Link
                    to={`/employer/messages?userId=${candidate._id}`}
                    className="btn-primary text-xs flex items-center gap-1 px-3 py-2"
                  >
                    <Mail className="h-3 w-3" />
                    Message
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
