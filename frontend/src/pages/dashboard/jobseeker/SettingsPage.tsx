import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import { useAuthStore } from '@/store/authStore';
import { User, Lock, AlertTriangle, Save, Eye, EyeOff } from 'lucide-react';
import toast from 'react-hot-toast';
import { cn } from '@/lib/utils';

type TabType = 'account' | 'security' | 'danger';

export default function JobSeekerSettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>('account');
  const { logout } = useAuth();

  const tabs = [
    { id: 'account' as TabType, label: 'Account', icon: User },
    { id: 'security' as TabType, label: 'Security', icon: Lock },
    { id: 'danger' as TabType, label: 'Danger Zone', icon: AlertTriangle },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Settings</h1>
        <p className="text-muted-foreground mt-1">Manage your account and security settings</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-6">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                'flex items-center gap-2 px-4 py-3 border-b-2 transition-colors font-medium',
                activeTab === tab.id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              )}
            >
              <tab.icon className="w-5 h-5" />
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'account' && <AccountTab />}
        {activeTab === 'security' && <SecurityTab logout={logout} />}
        {activeTab === 'danger' && <DangerZoneTab logout={logout} />}
      </div>
    </div>
  );
}

// Account Tab Component
function AccountTab() {
  const { user } = useAuthStore();
  const queryClient = useQueryClient();

  // Fetch user preferences
  const { data: userData, isLoading } = useQuery({
    queryKey: ['user-profile'],
    queryFn: async () => {
      const response = await api.get('/users/profile');
      return response.data.data.user;
    },
  });

  // Mutation to update preferences
  const updatePreferencesMutation = useMutation({
    mutationFn: async (preferences: { emailNotifications?: boolean; jobAlerts?: boolean }) => {
      const response = await api.put('/users/profile', { preferences });
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['user-profile'] });
      toast.success('Preferences updated successfully');
    },
    onError: (error: any) => {
      const errorData = error.response?.data;
      toast.error(errorData?.message || 'Failed to update preferences');
    },
  });

  const handleToggle = (field: 'emailNotifications' | 'jobAlerts', currentValue: boolean) => {
    const newValue = !currentValue;
    updatePreferencesMutation.mutate({
      [field]: newValue,
    });
  };

  const emailNotifications = userData?.preferences?.emailNotifications ?? true;
  const jobAlerts = userData?.preferences?.jobAlerts ?? true;

  return (
    <div className="space-y-6">
      {/* Account Summary */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h3 className="text-xl font-semibold">Account Summary</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Name</label>
            <p className="text-foreground font-medium">{user?.firstName} {user?.lastName}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Email</label>
            <p className="text-foreground font-medium">{user?.email}</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Role</label>
            <p className="text-foreground font-medium capitalize">{user?.role}</p>
          </div>

          {user?.headline && (
            <div>
              <label className="block text-sm font-medium text-muted-foreground mb-1">Headline</label>
              <p className="text-foreground font-medium">{user.headline}</p>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">Profile Completeness</label>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-500 to-purple-600 rounded-full transition-all duration-500"
                  style={{ width: `${user?.profileCompleteness || 0}%` }}
                />
              </div>
              <span className="text-sm font-semibold text-primary">{user?.profileCompleteness || 0}%</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-border">
          <p className="text-sm text-muted-foreground">
            To update your profile information, visit your <a href="/dashboard/profile" className="text-primary hover:underline font-medium">Profile Page</a>.
          </p>
        </div>
      </div>

      {/* Preferences */}
      <div className="bg-card border border-border rounded-lg p-6 space-y-4">
        <h3 className="text-xl font-semibold">Preferences</h3>
        
        {isLoading ? (
          <p className="text-sm text-muted-foreground">Loading preferences...</p>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Email Notifications</p>
                <p className="text-sm text-muted-foreground">Receive email updates about job matches and applications</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={emailNotifications}
                  onChange={() => handleToggle('emailNotifications', emailNotifications)}
                  disabled={updatePreferencesMutation.isPending}
                />
                <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">Job Alerts</p>
                <p className="text-sm text-muted-foreground">Get notified when new jobs match your profile</p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={jobAlerts}
                  onChange={() => handleToggle('jobAlerts', jobAlerts)}
                  disabled={updatePreferencesMutation.isPending}
                />
                <div className="w-11 h-6 bg-muted peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-primary rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Security Tab Component
function SecurityTab({ logout }: { logout: () => void }) {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const changePasswordMutation = useMutation({
    mutationFn: async (data: { currentPassword: string; newPassword: string }) => {
      const response = await api.put('/auth/change-password', data);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Password changed successfully! Please log in again.');
      setTimeout(() => logout(), 2000);
    },
    onError: (error: any) => {
      const errorData = error.response?.data;
      
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        errorData.errors.forEach((err: any) => {
          toast.error(err.msg || err.message || 'Validation error');
        });
      } else {
        toast.error(errorData?.message || 'Failed to change password');
      }
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error('New passwords do not match');
      return;
    }

    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    changePasswordMutation.mutate({
      currentPassword: passwordData.currentPassword,
      newPassword: passwordData.newPassword,
    });
  };

  return (
    <div className="space-y-6">
      {/* Change Password */}
      <form onSubmit={handlePasswordSubmit} className="bg-card border border-border rounded-lg p-6 space-y-4">
        <div>
          <h3 className="text-xl font-semibold">Change Password</h3>
          <p className="text-sm text-muted-foreground mt-1">
            Update your password to keep your account secure
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Current Password</label>
          <div className="relative">
            <input
              type={showCurrentPassword ? 'text' : 'password'}
              value={passwordData.currentPassword}
              onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
              required
              className="w-full px-4 py-2 pr-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowCurrentPassword(!showCurrentPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showCurrentPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">New Password</label>
          <div className="relative">
            <input
              type={showNewPassword ? 'text' : 'password'}
              value={passwordData.newPassword}
              onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
              required
              minLength={8}
              className="w-full px-4 py-2 pr-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowNewPassword(!showNewPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showNewPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">Confirm New Password</label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              value={passwordData.confirmPassword}
              onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
              required
              minLength={8}
              className="w-full px-4 py-2 pr-10 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={changePasswordMutation.isPending}
          className="flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-lg hover:bg-primary/90 disabled:opacity-50 font-medium"
        >
          <Lock className="w-5 h-5" />
          {changePasswordMutation.isPending ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </div>
  );
}

// Danger Zone Tab Component
function DangerZoneTab({ logout }: { logout: () => void }) {
  const [confirmDelete, setConfirmDelete] = useState('');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const response = await api.delete('/users/profile');
      return response.data;
    },
    onSuccess: () => {
      toast.success('Account deleted successfully');
      logout();
    },
    onError: (error: any) => {
      const errorData = error.response?.data;
      
      if (errorData?.errors && Array.isArray(errorData.errors)) {
        errorData.errors.forEach((err: any) => {
          toast.error(err.msg || err.message || 'Validation error');
        });
      } else {
        toast.error(errorData?.message || 'Failed to delete account');
      }
    },
  });

  const handleDelete = () => {
    if (confirmDelete === 'DELETE') {
      deleteMutation.mutate();
    } else {
      toast.error('Please type DELETE to confirm');
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-red-50 dark:bg-red-900/10 border-2 border-red-200 dark:border-red-800 rounded-lg p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-red-900 dark:text-red-100 mb-2">
              Delete Account
            </h3>
            <p className="text-red-800 dark:text-red-200 mb-4">
              Once you delete your account, there is no going back. This action will:
            </p>
            <ul className="list-disc list-inside space-y-1 text-red-800 dark:text-red-200 mb-6">
              <li>Permanently delete your profile</li>
              <li>Remove all job applications</li>
              <li>Delete saved jobs and preferences</li>
              <li>Remove all resumes and documents</li>
            </ul>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="bg-red-600 text-white px-6 py-2 rounded-lg hover:bg-red-700 font-medium"
            >
              Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border border-border rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-semibold mb-4">Confirm Account Deletion</h3>
            <p className="text-muted-foreground mb-4">
              This action cannot be undone. Type <strong>DELETE</strong> to confirm.
            </p>
            <input
              type="text"
              value={confirmDelete}
              onChange={(e) => setConfirmDelete(e.target.value)}
              placeholder="Type DELETE"
              className="w-full px-4 py-2 border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setShowDeleteModal(false);
                  setConfirmDelete('');
                }}
                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={confirmDelete !== 'DELETE' || deleteMutation.isPending}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50"
              >
                {deleteMutation.isPending ? 'Deleting...' : 'Delete Account'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
