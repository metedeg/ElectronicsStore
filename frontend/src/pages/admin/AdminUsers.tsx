import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Users, AlertCircle, Edit, Trash2, UserPlus, Shield, ShieldCheck, Calendar, Mail, User, Crown, Activity, Eye, EyeOff, RefreshCw } from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Label } from '../../ui/label';
import AdminLayout from '../../components/AdminLayout';
import AdminErrorFallback from '../../components/AdminErrorFallback';
import { adminService } from '../../services/adminService';
import { UserResponse } from '../../types';
import { toast } from 'sonner';
const AdminUsers: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserResponse | null>(null);
  const [editFormData, setEditFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
  });
  const queryClient = useQueryClient();
  const { data: usersData, isLoading, error } = useQuery<{
    content: UserResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }>({
    queryKey: ['admin-users', currentPage, searchTerm || ''],
    queryFn: () => adminService.getAllUsers(currentPage, 10, searchTerm || ''),
    placeholderData: (previousData) => previousData,
    staleTime: 0, // Always refetch to ensure fresh data
  });
  React.useEffect(() => {
    if (usersData) {
      console.log('Users API Response Structure:', {
        rawData: usersData,
        isArray: Array.isArray(usersData),
        hasContent: !!usersData?.content,
        hasUsers: !!usersData?.content?.length,
        directUsers: Array.isArray(usersData) ? usersData.length : 'not array',
        keys: Object.keys(usersData || {})
      });
    }
  }, [usersData]);
  React.useEffect(() => {
    if (error) {
      console.error('Users API Error:', error);
    }
  }, [error]);
  const updateUserStatusMutation = useMutation({
    mutationFn: ({ userId, isEnabled }: { userId: number; isEnabled: boolean }) =>
      adminService.updateUserStatus(userId, isEnabled),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User status updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update user status');
    },
  });
  const updateUserMutation = useMutation({
    mutationFn: ({ userId, data }: { userId: number; data: any }) =>
      adminService.updateUser(userId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User updated successfully');
      setIsEditModalOpen(false);
      setEditingUser(null);
      resetEditForm();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to update user';
      toast.error(errorMessage);
      console.error('Update user error:', error);
    },
  });
  const deleteUserMutation = useMutation({
    mutationFn: adminService.deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] });
      toast.success('User deleted successfully');
    },
    onError: (error: any) => {
      console.error('Delete user error:', error);
      let errorMessage = 'Failed to delete user';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      if (errorMessage.includes('Cannot delete admin users')) {
        toast.error('❌ Admin users cannot be deleted for security reasons');
      } else if (errorMessage.includes('User not found')) {
        toast.error('❌ User not found or already deleted');
      } else if (errorMessage.includes('Access denied')) {
        toast.error('❌ You do not have permission to delete this user');
      } else {
        toast.error(`❌ ${errorMessage}`);
      }
    },
  });
  const resetEditForm = () => {
    setEditFormData({
      firstName: '',
      lastName: '',
      phone: '',
    });
  };
  const handleEditUser = (user: UserResponse) => {
    setEditingUser(user);
    setEditFormData({
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || '',
    });
    setIsEditModalOpen(true);
  };
  const handleUpdateUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editFormData.firstName.trim()) {
      toast.error('First name is required');
      return;
    }
    if (!editFormData.lastName.trim()) {
      toast.error('Last name is required');
      return;
    }
    const payload = {
      firstName: editFormData.firstName.trim(),
      lastName: editFormData.lastName.trim(),
      phone: editFormData.phone.trim() || null,
    };
    updateUserMutation.mutate({
      userId: editingUser.id,
      data: payload,
    });
  };
  const handleStatusToggle = (user: UserResponse) => {
    if (window.confirm(`Are you sure you want to ${user.enabled ? 'disable' : 'enable'} this user?`)) {
      updateUserStatusMutation.mutate({
        userId: user.id,
        isEnabled: !user.enabled,
      });
    }
  };
  const handleDeleteUser = (user: UserResponse) => {
    if (window.confirm(`Are you sure you want to delete user "${user.firstName} ${user.lastName}"? This action cannot be undone.`)) {
      deleteUserMutation.mutate(user.id);
    }
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(0);
  };
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(0);
    }, 300); // 300ms debounce
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);
  const getUsers = () => {
    if (!usersData) return [];
    if (Array.isArray(usersData)) {
      return usersData;
    }
    if (usersData.content) {
      return usersData.content;
    }
    if ((usersData as any).users) {
      return (usersData as any).users;
    }
    return [];
  };
  const getTotalUsers = () => {
    if (!usersData) return 0;
    if (Array.isArray(usersData)) {
      return usersData.length;
    }
    return usersData.totalElements || (usersData as any).total || getUsers().length;
  };
  const users = getUsers();
  const totalUsers = getTotalUsers();
  const displayUsers = users;
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-12 bg-gray-200 rounded"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </AdminLayout>
    );
  }
  if (error) {
    console.error('Users error details:', error);
    return (
      <AdminLayout>
        <AdminErrorFallback 
          title="Failed to load users"
          message={error?.message || 'The users endpoint is currently experiencing issues.'}
          onRetry={() => queryClient.invalidateQueries({ queryKey: ['admin-users'] })}
        />
      </AdminLayout>
    );
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">User Management</h1>
            <p className="text-gray-600">Manage and monitor all registered users</p>
          </div>
          <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-users'] })}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
        {}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Users</CardTitle>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{totalUsers}</div>
              <p className="text-xs text-blue-600 mt-1">
                registered {totalUsers === 1 ? 'user' : 'users'}
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Active Users</CardTitle>
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <ShieldCheck className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">
                {displayUsers.filter((user: UserResponse) => user.enabled).length}
              </div>
              <p className="text-xs text-green-600 mt-1">enabled accounts</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Inactive Users</CardTitle>
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">
                {displayUsers.filter((user: UserResponse) => !user.enabled).length}
              </div>
              <p className="text-xs text-red-600 mt-1">disabled accounts</p>
            </CardContent>
          </Card>
        </div>
        {}
        <Card className="shadow-md border-0 bg-white">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search users by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </form>
          </CardContent>
        </Card>
        {}
        <Card className="shadow-lg border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b">
            <CardTitle className="flex items-center text-xl font-semibold text-gray-800">
              <Users className="h-6 w-6 mr-2 text-blue-600" />
              Users
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Manage user accounts and permissions
            </p>
          </CardHeader>
          <CardContent>
            {displayUsers.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Users className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No users found</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  {searchTerm 
                    ? `No users match your search for "${searchTerm}". Try adjusting your search terms.` 
                    : 'No users are registered in the system yet. Users will appear here once they create accounts.'}
                </p>
                {searchTerm && (
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => setSearchTerm('')}
                  >
                    Clear Search
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">User</th>
                      <th className="text-left py-3 px-4">Email</th>
                      <th className="text-left py-3 px-4">Role</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Created</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {displayUsers.map((user: UserResponse) => (
                      <tr key={user.id} className="border-b hover:bg-gradient-to-r hover:from-gray-50 hover:to-white transition-all duration-200">
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              user.roleName === 'ADMIN' 
                                ? 'bg-gradient-to-br from-purple-500 to-purple-600' 
                                : 'bg-gradient-to-br from-blue-500 to-blue-600'
                            }`}>
                              <span className="text-white text-sm font-bold">
                                {user.firstName[0]}{user.lastName[0]}
                              </span>
                            </div>
                            <div>
                              <p className="font-semibold text-gray-900">{user.firstName} {user.lastName}</p>
                              {user.phone && (
                                <p className="text-xs text-gray-500 flex items-center">
                                  <User className="h-3 w-3 mr-1" />
                                  {user.phone}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Mail className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600">{user.email}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge 
                            variant={user.roleName === 'ADMIN' ? 'default' : 'secondary'}
                            className={user.roleName === 'ADMIN' 
                              ? 'bg-purple-100 text-purple-800 border-purple-200' 
                              : 'bg-blue-100 text-blue-800 border-blue-200'
                            }
                          >
                            {user.roleName === 'ADMIN' && <Crown className="h-3 w-3 mr-1" />}
                            {user.roleName}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <Badge 
                            variant={user.enabled ? 'default' : 'destructive'}
                            className={user.enabled 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : 'bg-red-100 text-red-800 border-red-200'
                            }
                          >
                            {user.enabled ? (
                              <>
                                <Activity className="h-3 w-3 mr-1" />
                                Active
                              </>
                            ) : (
                              <>
                                <Eye className="h-3 w-3 mr-1" />
                                Inactive
                              </>
                            )}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Calendar className="h-4 w-4" />
                            <span>{new Date(user.createdAt).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditUser(user)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleStatusToggle(user)}
                              disabled={updateUserStatusMutation.isPending}
                              className={user.enabled 
                                ? 'text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200' 
                                : 'text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200'
                              }
                            >
                              {user.enabled ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </Button>
                            {user.roleName !== 'ADMIN' && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleDeleteUser(user)}
                                disabled={deleteUserMutation.isPending}
                                className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
            {}
            {usersData && (usersData.totalPages > 1 || Array.isArray(usersData)) && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-gray-600">
                  Showing {currentPage * 10 + 1} to {Math.min((currentPage + 1) * 10, totalUsers)} of {totalUsers} users
                </p>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 0}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage >= (usersData.totalPages - 1 || 0)}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
      {}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>Edit User</DialogTitle>
            <DialogDescription>
              Update the user's profile information
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateUser} className="space-y-4">
            <div>
              <Label htmlFor="edit-firstName">First Name</Label>
              <Input
                id="edit-firstName"
                value={editFormData.firstName}
                onChange={(e) => setEditFormData({ ...editFormData, firstName: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-lastName">Last Name</Label>
              <Input
                id="edit-lastName"
                value={editFormData.lastName}
                onChange={(e) => setEditFormData({ ...editFormData, lastName: e.target.value })}
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-phone">Phone (optional)</Label>
              <Input
                id="edit-phone"
                value={editFormData.phone}
                onChange={(e) => setEditFormData({ ...editFormData, phone: e.target.value })}
                placeholder="Enter phone number"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingUser(null);
                  resetEditForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateUserMutation.isPending}>
                {updateUserMutation.isPending ? 'Updating...' : 'Update User'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};
export default AdminUsers;
