import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Search, Briefcase, MapPin, User as UserIcon, Mail, X, GraduationCap, Calendar, Award } from 'lucide-react';
import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

export default function CandidatesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  
  // Initialize state from URL params
  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [skillsFilter, setSkillsFilter] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);

  // Sync searchParams changes back to state (when navigating with ?search=...)
  // Only update if the URL param actually changed to avoid loops
  useEffect(() => {
    const urlSearch = searchParams.get('search') || '';
    if (urlSearch !== searchTerm) {
      setSearchTerm(urlSearch);
    }
  }, [searchParams]); // Intentionally exclude searchTerm to prevent loop

  // Update URL when search term changes
  // Use a separate effect to avoid infinite loops
  useEffect(() => {
    const currentUrlSearch = searchParams.get('search') || '';
    if (searchTerm && searchTerm !== currentUrlSearch) {
      setSearchParams({ search: searchTerm });
    } else if (!searchTerm && currentUrlSearch) {
      setSearchParams({});
    }
  }, [searchTerm]); // Intentionally exclude setSearchParams and searchParams

  // Handle Escape key to close modal
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedCandidate(null);
      }
    };

    if (selectedCandidate) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = 'unset';
    };
  }, [selectedCandidate]);

  const { data, isLoading } = useQuery({
    queryKey: ['talent-pool', searchTerm, skillsFilter, locationFilter],
    queryFn: async () => {
      const response = await api.get('/users/search', {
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

  // Extract candidates array with defensive checks
  const rawCandidates = data?.data;
  const candidates = Array.isArray(rawCandidates) ? rawCandidates : [];
  
  // Safe access to pagination data
  const totalCandidates = data?.pagination?.total ?? 0;

  if (isLoading) return <LoadingSpinner fullScreen />;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Talent Pool</h1>
        <p className="text-muted-foreground mt-1">
          Search and connect with {totalCandidates} qualified candidate{totalCandidates !== 1 ? 's' : ''} in Ethiopia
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
            // Defensive null checks for all fields
            if (!candidate || !candidate._id) return null;
            
            const firstName = candidate.firstName || '';
            const lastName = candidate.lastName || '';
            const headline = candidate.headline || 'Job Seeker';
            const bio = candidate.bio || '';
            const profileImage = candidate.profileImage || '';
            
            // Safe array access with fallbacks
            const experience = Array.isArray(candidate.experience) ? candidate.experience : [];
            const education = Array.isArray(candidate.education) ? candidate.education : [];
            const skills = Array.isArray(candidate.skills) ? candidate.skills : [];
            
            const totalExperience = experience.length;
            const totalEducation = education.length;
            const hasMatchScore = (candidate.matchScore ?? 0) > 0;
            
            // Safe location access
            const city = candidate.location?.city || '';
            
            return (
              <div
                key={candidate._id}
                className="card p-6 hover:shadow-lg transition hover:border-primary relative"
              >
                <div className="flex items-start gap-4 mb-4">
                  <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 flex items-center justify-center">
                    {profileImage ? (
                      <img 
                        src={profileImage} 
                        alt={`${firstName} ${lastName}`} 
                        className="w-full h-full object-cover" 
                      />
                    ) : (
                      <span className="text-2xl font-bold text-gray-600">
                        {firstName?.[0] || '?'}{lastName?.[0] || ''}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold">
                      {firstName} {lastName}
                    </h3>
                    <p className="text-sm text-muted-foreground truncate">
                      {headline}
                    </p>
                    {city && (
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                        <MapPin className="h-3 w-3" />
                        <span>{city}</span>
                      </div>
                    )}
                    {/* Match Badge - moved below location */}
                    {hasMatchScore && (
                      <div className="inline-flex items-center gap-1 bg-gradient-to-r from-primary to-primary/80 text-white px-2.5 py-1 rounded-full text-xs font-semibold shadow-md mt-2">
                        <Award className="h-3 w-3 shrink-0" />
                        <span className="whitespace-nowrap">{candidate.matchScore}% Match</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Match Info */}
                {hasMatchScore && candidate.matchedJobTitle && (
                  <div className="mb-3 p-2 bg-primary/5 border border-primary/20 rounded-lg">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-semibold text-primary">Best match:</span> {candidate.matchedJobTitle}
                    </p>
                    {(candidate.matchedSkillCount ?? 0) > 0 && (
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {candidate.matchedSkillCount} required skill{candidate.matchedSkillCount !== 1 ? 's' : ''} matched
                      </p>
                    )}
                  </div>
                )}
                
                {bio && (
                  <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                    {bio}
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
                    <strong>{skills.length}</strong> skill{skills.length !== 1 ? 's' : ''}
                  </span>
                </div>
                
                <div className="flex flex-wrap gap-1 mb-4">
                  {skills.slice(0, 5).map((skill: any, idx: number) => {
                    // Handle both string and object format for skills
                    const skillName = typeof skill === 'string' ? skill : (skill?.name || '');
                    if (!skillName) return null;
                    
                    return (
                      <span 
                        key={idx} 
                        className="text-xs bg-secondary px-2 py-1 rounded"
                      >
                        {skillName}
                      </span>
                    );
                  })}
                  {skills.length > 5 && (
                    <span className="text-xs text-muted-foreground px-2 py-1">
                      +{skills.length - 5}
                    </span>
                  )}
                </div>
                
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedCandidate(candidate)}
                    className="btn-secondary text-xs flex-1 py-2"
                  >
                    View Profile
                  </button>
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

      {/* Candidate Profile Modal */}
      {selectedCandidate && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          onClick={() => setSelectedCandidate(null)}
        >
          <div
            className="bg-white dark:bg-gray-800 rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-border p-6 flex items-start justify-between">
              <div className="flex items-start gap-4 flex-1">
                <div className="relative w-20 h-20 rounded-full overflow-hidden flex-shrink-0 bg-gray-200 flex items-center justify-center">
                  {selectedCandidate.profileImage ? (
                    <img 
                      src={selectedCandidate.profileImage} 
                      alt={`${selectedCandidate.firstName || ''} ${selectedCandidate.lastName || ''}`}
                      className="w-full h-full object-cover" 
                    />
                  ) : (
                    <span className="text-3xl font-bold text-gray-600">
                      {selectedCandidate.firstName?.[0] || '?'}{selectedCandidate.lastName?.[0] || ''}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="text-2xl font-bold">
                    {selectedCandidate.firstName || ''} {selectedCandidate.lastName || ''}
                  </h2>
                  <p className="text-muted-foreground">
                    {selectedCandidate.headline || 'Job Seeker'}
                  </p>
                  {selectedCandidate.location?.city && (
                    <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                      <MapPin className="h-4 w-4" />
                      <span>{selectedCandidate.location.city}</span>
                    </div>
                  )}
                </div>
              </div>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 space-y-6">
              {/* Bio */}
              {selectedCandidate.bio && (
                <div>
                  <h3 className="font-semibold text-lg mb-2">About</h3>
                  <p className="text-muted-foreground whitespace-pre-wrap">{selectedCandidate.bio}</p>
                </div>
              )}

              {/* Skills */}
              {Array.isArray(selectedCandidate.skills) && selectedCandidate.skills.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedCandidate.skills.map((skill: any, idx: number) => {
                      // Handle both string and object format
                      const skillName = typeof skill === 'string' ? skill : (skill?.name || '');
                      if (!skillName) return null;
                      
                      return (
                        <span 
                          key={idx} 
                          className="bg-primary/10 text-primary px-3 py-1.5 rounded-full text-sm font-medium"
                        >
                          {skillName}
                        </span>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Work Experience */}
              {Array.isArray(selectedCandidate.experience) && selectedCandidate.experience.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Work Experience</h3>
                  <div className="space-y-4">
                    {selectedCandidate.experience.map((exp: any, idx: number) => {
                      if (!exp) return null;
                      
                      const role = exp.role || exp.title || 'Position';
                      const company = exp.company || 'Company';
                      const startYear = exp.startDate ? new Date(exp.startDate).getFullYear() : '';
                      const endYear = exp.endDate ? new Date(exp.endDate).getFullYear() : '';
                      const duration = exp.duration || '';
                      
                      return (
                        <div key={idx} className="flex gap-3 pb-4 border-b border-border last:border-0">
                          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <Briefcase className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold">{role}</h4>
                            <p className="text-muted-foreground">{company}</p>
                            {(startYear || duration) && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                                <Calendar className="h-3 w-3" />
                                <span>
                                  {startYear && `${startYear}`}
                                  {startYear && endYear && ` - ${endYear}`}
                                  {duration && ` ${duration}`}
                                </span>
                              </div>
                            )}
                            {exp.description && (
                              <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                                {exp.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Education */}
              {Array.isArray(selectedCandidate.education) && selectedCandidate.education.length > 0 && (
                <div>
                  <h3 className="font-semibold text-lg mb-3">Education</h3>
                  <div className="space-y-4">
                    {selectedCandidate.education.map((edu: any, idx: number) => {
                      if (!edu) return null;
                      
                      const degree = edu.degree || 'Degree';
                      const institution = edu.institution || edu.school || 'Institution';
                      const year = edu.year || (edu.graduationDate ? new Date(edu.graduationDate).getFullYear() : '');
                      
                      return (
                        <div key={idx} className="flex gap-3 pb-4 border-b border-border last:border-0">
                          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                            <GraduationCap className="h-5 w-5 text-primary" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-semibold">{degree}</h4>
                            <p className="text-muted-foreground">{institution}</p>
                            {year && (
                              <div className="flex items-center gap-1 text-sm text-muted-foreground mt-1">
                                <Calendar className="h-3 w-3" />
                                <span>{year}</span>
                              </div>
                            )}
                            {edu.description && (
                              <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap">
                                {edu.description}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-border p-6 flex gap-3">
              <Link
                to={`/employer/messages?userId=${selectedCandidate._id || ''}`}
                className="btn-primary flex-1 flex items-center justify-center gap-2"
              >
                <Mail className="h-4 w-4" />
                Message Candidate
              </Link>
              <button
                onClick={() => setSelectedCandidate(null)}
                className="btn-secondary px-6"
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
