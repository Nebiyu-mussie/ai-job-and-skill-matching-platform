import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, Edit2, Trash2, Check, X } from 'lucide-react';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

type Tab = 'categories' | 'skills';

export default function CategoriesPage() {
  const [activeTab, setActiveTab] = useState<Tab>('categories');
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState<string | null>(null);
  const [editingCategoryName, setEditingCategoryName] = useState('');

  const queryClient = useQueryClient();

  // Fetch categories
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ['admin-categories'],
    queryFn: async () => {
      const response = await api.get('/categories');
      return response.data.data;
    },
  });

  // Fetch skills
  const { data: skillsData, isLoading: skillsLoading } = useQuery({
    queryKey: ['admin-skills'],
    queryFn: async () => {
      const response = await api.get('/admin/skills?limit=100');
      return response.data.data;
    },
    enabled: activeTab === 'skills',
  });

  // Create category mutation
  const createCategoryMutation = useMutation({
    mutationFn: async (name: string) => {
      const response = await api.post('/categories', { name });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Category created successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setIsAddingCategory(false);
      setNewCategoryName('');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to create category');
    },
  });

  // Update category mutation
  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const response = await api.patch(`/categories/${id}`, { name });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Category updated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
      setEditingCategoryId(null);
      setEditingCategoryName('');
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update category');
    },
  });

  // Toggle category active status
  const toggleCategoryMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: string; isActive: boolean }) => {
      const response = await api.patch(`/categories/${id}`, { isActive });
      return response.data;
    },
    onSuccess: () => {
      toast.success('Category status updated');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to update status');
    },
  });

  // Delete (deactivate) category
  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await api.delete(`/categories/${id}`);
      return response.data;
    },
    onSuccess: () => {
      toast.success('Category deactivated');
      queryClient.invalidateQueries({ queryKey: ['admin-categories'] });
    },
    onError: (error: any) => {
      toast.error(error?.response?.data?.message || 'Failed to deactivate category');
    },
  });

  const handleCreateCategory = () => {
    if (!newCategoryName.trim()) {
      toast.error('Category name is required');
      return;
    }
    createCategoryMutation.mutate(newCategoryName.trim());
  };

  const handleUpdateCategory = (id: string) => {
    if (!editingCategoryName.trim()) {
      toast.error('Category name is required');
      return;
    }
    updateCategoryMutation.mutate({ id, name: editingCategoryName.trim() });
  };

  const categories = categoriesData?.categories || [];
  const skills = skillsData || [];

  if (categoriesLoading && activeTab === 'categories') {
    return <LoadingSpinner fullScreen />;
  }

  if (skillsLoading && activeTab === 'skills') {
    return <LoadingSpinner fullScreen />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Categories & Skills Management</h1>
        <p className="text-muted-foreground mt-1">
          Manage job categories and skill database
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-border">
        <div className="flex gap-8">
          <button
            onClick={() => setActiveTab('categories')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'categories'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Job Categories ({categories.length})
          </button>
          <button
            onClick={() => setActiveTab('skills')}
            className={`pb-3 border-b-2 transition-colors ${
              activeTab === 'skills'
                ? 'border-primary text-primary font-medium'
                : 'border-transparent text-muted-foreground hover:text-foreground'
            }`}
          >
            Skills ({skills.length})
          </button>
        </div>
      </div>

      {/* Categories Tab */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          {/* Add Category Form */}
          {!isAddingCategory ? (
            <button
              onClick={() => setIsAddingCategory(true)}
              className="btn-primary flex items-center gap-2"
            >
              <Plus className="h-4 w-4" />
              Add Category
            </button>
          ) : (
            <div className="card p-4 flex items-center gap-3">
              <input
                type="text"
                placeholder="Category name (e.g., Technology & IT)"
                className="input-field flex-1"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleCreateCategory()}
                autoFocus
              />
              <button
                onClick={handleCreateCategory}
                disabled={createCategoryMutation.isPending}
                className="btn-primary px-4 py-2"
              >
                <Check className="h-4 w-4" />
              </button>
              <button
                onClick={() => {
                  setIsAddingCategory(false);
                  setNewCategoryName('');
                }}
                className="btn-secondary px-4 py-2"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Categories List */}
          <div className="card divide-y divide-border">
            {categories.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground">
                No categories found. Add your first category above.
              </div>
            ) : (
              categories.map((category: any) => (
                <div
                  key={category._id}
                  className="flex items-center justify-between p-4 hover:bg-muted/50 transition"
                >
                  {editingCategoryId === category._id ? (
                    <div className="flex items-center gap-3 flex-1">
                      <input
                        type="text"
                        className="input-field flex-1"
                        value={editingCategoryName}
                        onChange={(e) => setEditingCategoryName(e.target.value)}
                        onKeyDown={(e) =>
                          e.key === 'Enter' && handleUpdateCategory(category._id)
                        }
                        autoFocus
                      />
                      <button
                        onClick={() => handleUpdateCategory(category._id)}
                        disabled={updateCategoryMutation.isPending}
                        className="btn-primary px-3 py-2"
                      >
                        <Check className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          setEditingCategoryId(null);
                          setEditingCategoryName('');
                        }}
                        className="btn-secondary px-3 py-2"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3">
                        <span className="font-medium">{category.name}</span>
                        {!category.isActive && (
                          <span className="text-xs bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-gray-600 dark:text-gray-400">
                            Inactive
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setEditingCategoryId(category._id);
                            setEditingCategoryName(category.name);
                          }}
                          className="p-2 hover:bg-secondary rounded transition"
                          title="Edit"
                        >
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() =>
                            toggleCategoryMutation.mutate({
                              id: category._id,
                              isActive: !category.isActive,
                            })
                          }
                          className={`px-3 py-1 rounded text-sm font-medium transition ${
                            category.isActive
                              ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 hover:bg-emerald-200'
                              : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400 hover:bg-gray-200'
                          }`}
                        >
                          {category.isActive ? 'Active' : 'Inactive'}
                        </button>
                        {category.isActive && (
                          <button
                            onClick={() => {
                              if (
                                confirm(
                                  `Deactivate "${category.name}"? This will hide it from job postings.`
                                )
                              ) {
                                deleteCategoryMutation.mutate(category._id);
                              }
                            }}
                            className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 dark:text-red-400 rounded transition"
                            title="Deactivate"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Skills Tab */}
      {activeTab === 'skills' && (
        <div className="space-y-4">
          <div className="card p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <p className="text-sm text-blue-900 dark:text-blue-200">
              <strong>Note:</strong> Skills are automatically extracted from resumes and job
              postings. Contact your system administrator to add custom skills manually.
            </p>
          </div>

          {/* Skills List */}
          <div className="card">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted/50 border-b border-border">
                  <tr>
                    <th className="text-left p-4 font-medium">Skill Name</th>
                    <th className="text-left p-4 font-medium">Category</th>
                    <th className="text-center p-4 font-medium">Jobs</th>
                    <th className="text-center p-4 font-medium">Users</th>
                    <th className="text-center p-4 font-medium">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {skills.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        No skills found. Skills will appear as they are extracted from resumes and
                        job postings.
                      </td>
                    </tr>
                  ) : (
                    skills.map((skill: any) => (
                      <tr key={skill._id} className="hover:bg-muted/30 transition">
                        <td className="p-4 font-medium">{skill.name}</td>
                        <td className="p-4 text-muted-foreground">{skill.category}</td>
                        <td className="p-4 text-center">{skill.jobCount || 0}</td>
                        <td className="p-4 text-center">{skill.userCount || 0}</td>
                        <td className="p-4 text-center">
                          <span
                            className={`text-xs px-2 py-1 rounded ${
                              skill.isActive
                                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
                            }`}
                          >
                            {skill.isActive ? 'Active' : 'Inactive'}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
