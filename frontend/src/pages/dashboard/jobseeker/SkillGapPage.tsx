import { useState } from 'react';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { TrendingUp, BookOpen, Award, ArrowRight, ExternalLink, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Link } from 'react-router-dom';

export default function SkillGapPage() {
  const { user } = useAuthStore();
  const [selectedJobId, setSelectedJobId] = useState('');

  const { data: matchData } = useQuery({
    queryKey: ['my-matches-for-gap'],
    queryFn: async () => {
      const res = await api.get('/matches/my-matches?limit=20');
      return res.data.data;
    },
  });

  const { data: gapData, isLoading: gapLoading } = useQuery({
    queryKey: ['skill-gap', selectedJobId],
    queryFn: async () => {
      const res = await api.get(`/matches/skill-gap/${selectedJobId}`);
      return res.data.data;
    },
    enabled: !!selectedJobId,
  });

  // Fetch curated courses for missing skills
  const missingSkills = Array.isArray(gapData?.missingSkills) ? gapData.missingSkills : [];
  
  const { data: coursesData, isLoading: coursesLoading } = useQuery({
    queryKey: ['skill-gap-courses', selectedJobId, missingSkills],
    queryFn: async () => {
      if (missingSkills.length === 0) return { courses: [] };
      const response = await api.post('/recommendations/courses/for-skills', {
        missingSkills,
      });
      return response.data.data;
    },
    enabled: !!selectedJobId && missingSkills.length > 0,
  });

  const matches = matchData || [];
  const userSkills = user?.skills?.map((s) => s.name) || [];
  const courses = Array.isArray(coursesData?.courses) ? coursesData.courses : [];
  
  // Find selected job details for the "View Job Details" link
  const selectedJob = matches.find((m: any) => m.job?._id === selectedJobId);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-black text-foreground">Skill Gap Analysis</h1>
        <p className="text-muted-foreground mt-1">See which skills you're missing for specific jobs and how to learn them.</p>
      </motion.div>

      {/* Job selector */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-semibold text-foreground">Select a Job to Analyze</h2>
          {selectedJobId && selectedJob && (
            <Link 
              to={`/jobs/${selectedJobId}`}
              className="text-sm text-primary hover:underline flex items-center gap-1 font-medium"
            >
              View Job Details <ArrowRight className="h-4 w-4" />
            </Link>
          )}
        </div>
        <select
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
          className="input-field"
        >
          <option value="">— Choose from your top matches —</option>
          {matches.map((m: any) => (
            <option key={m._id} value={m.job?._id}>
              {m.job?.title} · {m.overallScore}% match
            </option>
          ))}
        </select>
      </div>

      {/* Your current skills */}
      <div className="card p-5">
        <h2 className="font-semibold text-foreground mb-3">Your Current Skills ({userSkills.length})</h2>
        {userSkills.length === 0 ? (
          <p className="text-sm text-muted-foreground">No skills added yet. Update your profile to add skills.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {userSkills.map((skill) => (
              <span key={skill} className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400 text-sm font-medium">
                {skill}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Gap analysis results */}
      {selectedJobId && (
        <div className="space-y-5">
          {gapLoading ? (
            <div className="card p-8 flex items-center justify-center">
              <div className="text-center">
                <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Analyzing skill gap…</p>
              </div>
            </div>
          ) : gapData ? (
            <>
              {/* Summary */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="card p-4 text-center">
                  <p className="text-3xl font-black text-emerald-600">{gapData.userSkills?.length || 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">Your Skills</p>
                </div>
                <div className="card p-4 text-center">
                  <p className="text-3xl font-black text-red-500">{gapData.missingSkills?.length || 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">Missing Skills</p>
                </div>
                <div className="card p-4 text-center">
                  <p className="text-3xl font-black text-brand-600">{gapData.requiredSkills?.length || 0}</p>
                  <p className="text-sm text-muted-foreground mt-1">Required Skills</p>
                </div>
              </div>

              {/* Matched Skills Display */}
              {Array.isArray(gapData.matchedSkills) && gapData.matchedSkills.length > 0 && (
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <h2 className="font-semibold text-foreground">Skills You Have ({gapData.matchedSkills.length})</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {gapData.matchedSkills.map((skill: string, idx: number) => (
                      <span
                        key={`matched-${idx}`}
                        className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-300 text-sm font-medium flex items-center gap-1.5"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Missing Skills Display */}
              {missingSkills.length > 0 && (
                <div className="card p-5">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle className="h-5 w-5 text-amber-500" />
                    <h2 className="font-semibold text-foreground">Skills to Develop ({missingSkills.length})</h2>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {missingSkills.map((skill: string, idx: number) => (
                      <span
                        key={`missing-${idx}`}
                        className="px-3 py-1.5 rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300 text-sm font-medium flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Curated Course Recommendations */}
              {missingSkills.length > 0 && (
                <div className="card p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <BookOpen className="w-5 h-5 text-primary" />
                    <h2 className="font-bold text-foreground">Recommended Courses for This Job</h2>
                  </div>

                  {coursesLoading ? (
                    <div className="flex items-center justify-center py-8">
                      <Loader2 className="w-6 h-6 animate-spin text-primary" />
                    </div>
                  ) : courses.length > 0 ? (
                    <div className="grid gap-4">
                      {courses.map((course: any, index: number) => (
                        <div
                          key={`course-${index}`}
                          className="p-4 rounded-lg bg-gradient-to-br from-brand-50 to-brand-100/50 dark:from-brand-950/30 dark:to-brand-900/20 border border-brand-200 dark:border-brand-800"
                        >
                          <div className="flex items-start gap-3">
                            <div className="w-10 h-10 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center flex-shrink-0">
                              <BookOpen className="w-5 h-5 text-brand-600 dark:text-brand-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                              <h5 className="font-semibold text-foreground text-sm mb-1">{course?.title || 'Course'}</h5>
                              <p className="text-xs text-muted-foreground mb-2 line-clamp-2">{course?.description || ''}</p>
                              <div className="flex flex-wrap items-center gap-2 mb-2">
                                <span className="text-xs text-primary font-medium">{course?.platform || 'Online'}</span>
                                {course?.duration && (
                                  <>
                                    <span className="text-xs text-muted-foreground">•</span>
                                    <span className="text-xs text-muted-foreground">{course.duration}</span>
                                  </>
                                )}
                                {course?.level && (
                                  <>
                                    <span className="text-xs text-muted-foreground">•</span>
                                    <span className="text-xs text-brand-600 dark:text-brand-400 font-medium capitalize">
                                      {course.level}
                                    </span>
                                  </>
                                )}
                              </div>
                              {course?.url && (
                                <a
                                  href={course.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary hover:underline flex items-center gap-1 font-medium"
                                >
                                  View Course <ExternalLink className="w-3 h-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No course recommendations available at the moment.
                    </p>
                  )}
                </div>
              )}

              {/* Missing skills with recommendations */}
              {gapData.recommendations?.length > 0 && (
                <div className="card p-6">
                  <h2 className="font-bold text-foreground mb-5">
                    <TrendingUp className="w-5 h-5 inline mr-2 text-primary" />
                    Skills to Learn &amp; Recommendations
                  </h2>
                  <div className="space-y-5">
                    {gapData.recommendations.map((item: any) => (
                      <div key={item.skill} className="border border-border rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3">
                          <h3 className="font-semibold text-foreground">{item.skill}</h3>
                          <span className={`badge px-2.5 py-1 text-xs ${item.priority === 'high' ? 'bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400' : 'bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400'}`}>
                            {item.priority} priority
                          </span>
                        </div>
                        {item.recommendations?.length > 0 && (
                          <div className="space-y-2">
                            {item.recommendations.map((rec: any, i: number) => (
                              <div key={i} className="flex items-start gap-3 p-3 rounded-lg bg-muted/50">
                                {rec.type === 'course'
                                  ? <BookOpen className="w-4 h-4 text-brand-500 mt-0.5 shrink-0" />
                                  : <Award className="w-4 h-4 text-purple-500 mt-0.5 shrink-0" />}
                                <div className="flex-1 min-w-0">
                                  <p className="text-sm font-medium text-foreground">{rec.title}</p>
                                  <p className="text-xs text-muted-foreground">{rec.provider} {rec.duration && `· ${rec.duration}`}</p>
                                </div>
                                {rec.url && (
                                  <a href={rec.url} target="_blank" rel="noopener noreferrer"
                                    className="text-xs text-primary hover:underline flex items-center gap-1 shrink-0">
                                    Learn <ArrowRight className="w-3 h-3" />
                                  </a>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
