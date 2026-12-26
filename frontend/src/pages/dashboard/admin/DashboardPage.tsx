import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { Users, Briefcase, Building2, TrendingUp, Activity, Database, CheckCircle, Clock } from 'lucide-react';
import { motion } from 'framer-motion';
import { formatDistanceToNow } from 'date-fns';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';

export default function AdminDashboard() {
  const { data, isLoading } = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: async () => {
      const response = await api.get('/analytics/admin');
      return response.data.data;
    },
    refetchInterval: 60000, // Refetch every minute
  });

  if (isLoading) return <LoadingSpinner fullScreen />;

  const stats = [
    { 
      icon: Users, 
      label: 'Total Users', 
      value: data?.users.total || 0, 
      change: `+${data?.users.new || 0} this month`,
      color: 'text-blue-500',
      bgColor: 'bg-blue-500/10'
    },
    { 
      icon: Building2, 
      label: 'Employers', 
      value: data?.employers.total || 0,
      change: `${data?.employers.pending || 0} pending verification`,
      color: 'text-green-500',
      bgColor: 'bg-green-500/10'
    },
    { 
      icon: Briefcase, 
      label: 'Active Jobs', 
      value: data?.jobs.active || 0,
      change: `${data?.jobs.total || 0} total jobs`,
      color: 'text-purple-500',
      bgColor: 'bg-purple-500/10'
    },
    { 
      icon: TrendingUp, 
      label: 'Applications', 
      value: data?.applications.total || 0,
      change: `${data?.applications.pending || 0} pending review`,
      color: 'text-orange-500',
      bgColor: 'bg-orange-500/10'
    },
  ];

  const ActivityItem = ({ activity }: { activity: any }) => (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-accent/50 transition-colors">
      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
        activity.type === 'user_registration' ? 'bg-blue-500/10 text-blue-500' :
        activity.type === 'job_posted' ? 'bg-purple-500/10 text-purple-500' :
        'bg-green-500/10 text-green-500'
      }`}>
        {activity.type === 'user_registration' ? '👤' :
         activity.type === 'job_posted' ? '💼' : '📝'}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm text-foreground line-clamp-1">{activity.description}</p>
        <p className="text-xs text-muted-foreground mt-0.5">
          {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
        </p>
      </div>
    </div>
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Monitor platform health and activity</p>
      </div>

      {/* Stats Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.1 }}
            className="border border-border rounded-xl p-6 hover:shadow-lg transition-shadow bg-card"
          >
            <div className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center mb-4`}>
              <stat.icon className={`h-6 w-6 ${stat.color}`} />
            </div>
            <p className="text-3xl font-bold text-foreground mb-1">{stat.value.toLocaleString()}</p>
            <p className="text-sm font-medium text-muted-foreground mb-1">{stat.label}</p>
            <p className="text-xs text-muted-foreground">{stat.change}</p>
          </motion.div>
        ))}
      </div>

      {/* Visual Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* User Breakdown Donut Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="border border-border rounded-xl p-6 bg-card"
        >
          <h2 className="text-xl font-semibold text-foreground mb-6">User Breakdown</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={[
                  { 
                    name: 'Job Seekers', 
                    value: data?.users?.byRole?.jobseeker || 0,
                    color: '#6366f1'
                  },
                  { 
                    name: 'Employers', 
                    value: data?.users?.byRole?.employer || 0,
                    color: '#10b981'
                  },
                  { 
                    name: 'Admins', 
                    value: data?.users?.byRole?.admin || 0,
                    color: '#f59e0b'
                  }
                ]}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={2}
                dataKey="value"
                label={({ name, value }) => `${name}: ${value}`}
                labelLine={{ stroke: 'currentColor', strokeWidth: 1 }}
              >
                {[
                  { name: 'Job Seekers', value: data?.users?.byRole?.jobseeker || 0, color: '#6366f1' },
                  { name: 'Employers', value: data?.users?.byRole?.employer || 0, color: '#10b981' },
                  { name: 'Admins', value: data?.users?.byRole?.admin || 0, color: '#f59e0b' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))'
                }}
              />
              <Legend 
                verticalAlign="bottom" 
                height={36}
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 pt-4 border-t border-border">
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">Verified Employers</span>
              <span className="font-semibold text-green-600">
                {(data?.employers?.total || 0) - (data?.employers?.pending || 0)}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm mt-2">
              <span className="text-muted-foreground">Pending Verification</span>
              <span className="font-semibold text-orange-600">
                {data?.employers?.pending || 0}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Platform Activity Bar Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="border border-border rounded-xl p-6 bg-card"
        >
          <h2 className="text-xl font-semibold text-foreground mb-6">Platform Activity</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={[
                { name: 'Users', value: data?.users?.total || 0, color: '#6366f1' },
                { name: 'Employers', value: data?.employers?.total || 0, color: '#10b981' },
                { name: 'Jobs', value: data?.jobs?.total || 0, color: '#8b5cf6' },
                { name: 'Applications', value: data?.applications?.total || 0, color: '#f59e0b' }
              ]}
              margin={{ top: 20, right: 30, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis 
                dataKey="name" 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <YAxis 
                stroke="hsl(var(--muted-foreground))"
                tick={{ fill: 'hsl(var(--muted-foreground))' }}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  color: 'hsl(var(--foreground))'
                }}
                cursor={{ fill: 'hsl(var(--accent))' }}
              />
              <Bar 
                dataKey="value" 
                fill="#6366f1"
                radius={[8, 8, 0, 0]}
              >
                {[
                  { name: 'Users', value: data?.users?.total || 0, color: '#6366f1' },
                  { name: 'Employers', value: data?.employers?.total || 0, color: '#10b981' },
                  { name: 'Jobs', value: data?.jobs?.total || 0, color: '#8b5cf6' },
                  { name: 'Applications', value: data?.applications?.total || 0, color: '#f59e0b' }
                ].map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <div className="mt-4 pt-4 border-t border-border">
            <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#6366f1]"></div>
                <span className="text-xs text-muted-foreground">Active Users</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#10b981]"></div>
                <span className="text-xs text-muted-foreground">Verified Employers</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#8b5cf6]"></div>
                <span className="text-xs text-muted-foreground">Posted Jobs</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-[#f59e0b]"></div>
                <span className="text-xs text-muted-foreground">Job Applications</span>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Database Health & Activity */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Database Health */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="border border-border rounded-xl p-6 bg-card"
        >
          <div className="flex items-center gap-2 mb-6">
            <Database className="h-5 w-5 text-brand-600" />
            <h2 className="text-xl font-semibold text-foreground">Database Health</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Status</span>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium text-foreground capitalize">
                  {data?.database?.status || 'Healthy'}
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Database Size</span>
              <span className="text-sm font-medium text-foreground">{data?.database?.size || 'N/A'}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Collections</span>
              <span className="text-sm font-medium text-foreground">{data?.database?.collections || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Total Documents</span>
              <span className="text-sm font-medium text-foreground">{data?.database?.documents?.toLocaleString() || 0}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
              <span className="text-sm text-muted-foreground">Index Size</span>
              <span className="text-sm font-medium text-foreground">{data?.database?.indexSize || 'N/A'}</span>
            </div>
          </div>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="border border-border rounded-xl p-6 bg-card"
        >
          <div className="flex items-center gap-2 mb-6">
            <Activity className="h-5 w-5 text-brand-600" />
            <h2 className="text-xl font-semibold text-foreground">Recent Activity</h2>
          </div>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {data?.recentActivity?.users?.slice(0, 3).map((activity: any, idx: number) => (
              <ActivityItem key={`user-${idx}`} activity={activity} />
            ))}
            {data?.recentActivity?.jobs?.slice(0, 3).map((activity: any, idx: number) => (
              <ActivityItem key={`job-${idx}`} activity={activity} />
            ))}
            {data?.recentActivity?.applications?.slice(0, 3).map((activity: any, idx: number) => (
              <ActivityItem key={`app-${idx}`} activity={activity} />
            ))}
            {(!data?.recentActivity || (
              !data.recentActivity.users?.length &&
              !data.recentActivity.jobs?.length &&
              !data.recentActivity.applications?.length
            )) && (
              <p className="text-center text-muted-foreground py-8">No recent activity</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* User Distribution & Application Stats */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* User Distribution */}
        <div className="border border-border rounded-xl p-6 bg-card">
          <h2 className="text-xl font-semibold text-foreground mb-6">User Distribution</h2>
          <div className="space-y-3">
            {Object.entries(data?.users?.byRole || {}).map(([role, count]: [string, any]) => (
              <div key={role} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium text-foreground capitalize">{role}s</span>
                <span className="text-sm font-bold text-brand-600">{count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Application Status */}
        <div className="border border-border rounded-xl p-6 bg-card">
          <h2 className="text-xl font-semibold text-foreground mb-6">Application Status</h2>
          <div className="space-y-3">
            {Object.entries(data?.applications?.byStatus || {}).map(([status, count]: [string, any]) => (
              <div key={status} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                <span className="text-sm font-medium text-foreground capitalize">{status}</span>
                <span className="text-sm font-bold text-brand-600">{count.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Matching Stats */}
      {data?.matching && (
        <div className="border border-border rounded-xl p-6 bg-card">
          <h2 className="text-xl font-semibold text-foreground mb-6">AI Matching Performance</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Total Matches Generated</p>
              <p className="text-3xl font-bold text-foreground">{data.matching.totalMatches?.toLocaleString() || 0}</p>
            </div>
            <div className="p-4 bg-muted/50 rounded-lg">
              <p className="text-sm text-muted-foreground mb-2">Average Match Score</p>
              <p className="text-3xl font-bold text-brand-600">{data.matching.avgMatchScore || 0}%</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
