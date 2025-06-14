import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, Tag, AlertCircle, TrendingUp, Star, Calendar, Package } from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Label } from '../../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../ui/dialog';
import { toast } from 'sonner';
import AdminLayout from '../../components/AdminLayout';
import { adminService } from '../../services/adminService';
interface Brand {
  id: number;
  name: string;
  description?: string;
}
const AdminBrands: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
  });
  const queryClient = useQueryClient();
  const { data: brands, isLoading, error } = useQuery<Brand[]>({
    queryKey: ['admin-brands'],
    queryFn: adminService.getAllBrandsAdmin,
  });
  const createBrandMutation = useMutation({
    mutationFn: adminService.createBrand,
    onSuccess: () => {
      toast.success('Brand created successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      setIsCreateDialogOpen(false);
      setFormData({ name: '', description: '' });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to create brand');
    },
  });
  const updateBrandMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminService.updateBrand(id, data),
    onSuccess: () => {
      toast.success('Brand updated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
      setIsEditDialogOpen(false);
      setEditingBrand(null);
      setFormData({ name: '', description: '' });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to update brand');
    },
  });
  const deleteBrandMutation = useMutation({
    mutationFn: adminService.deleteBrand,
    onSuccess: () => {
      toast.success('Brand deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-brands'] });
    },
    onError: (error: any) => {
      toast.error(error.message || 'Failed to delete brand');
    },
  });
  const handleCreateBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      toast.error('Brand name is required');
      return;
    }
    createBrandMutation.mutate(formData);
  };
  const handleUpdateBrand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !editingBrand) {
      toast.error('Brand name is required');
      return;
    }
    updateBrandMutation.mutate({
      id: editingBrand.id,
      data: formData,
    });
  };
  const handleEditBrand = (brand: Brand) => {
    setEditingBrand(brand);
    setFormData({
      name: brand.name,
      description: brand.description || '',
    });
    setIsEditDialogOpen(true);
  };
  const handleDeleteBrand = (brand: Brand) => {
    if (window.confirm(`Are you sure you want to delete "${brand.name}"? This action cannot be undone.`)) {
      deleteBrandMutation.mutate(brand.id);
    }
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    toast.info('Search functionality active');
  };
  const filteredBrands = brands?.filter(brand =>
    brand.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    brand.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Tag className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Loading brands...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }
  if (error) {
    return (
      <AdminLayout>
        <div className="text-center py-12">
          <AlertCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load brands</h3>
          <p className="text-gray-600">Please try refreshing the page.</p>
        </div>
      </AdminLayout>
    );
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Brand Management</h1>
            <p className="text-gray-600">Manage product brands</p>
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Add Brand
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Brand</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreateBrand} className="space-y-4">
                <div>
                  <Label htmlFor="name">Brand Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter brand name"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="description">Description (Optional)</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Enter brand description"
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={createBrandMutation.isPending}
                  >
                    {createBrandMutation.isPending ? 'Creating...' : 'Create Brand'}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
        {}
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Total Brands</CardTitle>
            <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
              <Tag className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">{brands?.length || 0}</div>
            <p className="text-xs text-purple-600 mt-1">
              {(brands?.length || 0) === 1 ? 'brand' : 'brands'} registered
            </p>
          </CardContent>
        </Card>
        {}
        <Card className="shadow-md border-0 bg-white">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search brands by name or description..."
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
              <Tag className="h-6 w-6 mr-2 text-blue-600" />
              Brands
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Manage product brands and their information
            </p>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-3 px-4">Name</th>
                    <th className="text-left py-3 px-4">Description</th>
                    <th className="text-left py-3 px-4">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBrands.map((brand) => (
                    <tr key={brand.id} className="border-b hover:bg-gradient-to-r hover:from-gray-50 hover:to-white transition-all duration-200">
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center">
                            <Tag className="h-5 w-5 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-gray-900">{brand.name}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-4 text-gray-600 max-w-md">
                        <p className="truncate">{brand.description || (
                          <span className="text-gray-400 italic">No description</span>
                        )}</p>
                      </td>
                      <td className="py-4 px-4">
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEditBrand(brand)}
                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteBrand(brand)}
                            disabled={deleteBrandMutation.isPending}
                            className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {filteredBrands.length === 0 && (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Tag className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No brands found</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  {searchTerm 
                    ? `No brands match your search for "${searchTerm}". Try adjusting your search terms.` 
                    : 'No brands created yet. Create your first brand to organize your products.'}
                </p>
                {searchTerm ? (
                  <Button 
                    variant="outline" 
                    className="mt-4"
                    onClick={() => setSearchTerm('')}
                  >
                    Clear Search
                  </Button>
                ) : (
                  <Button 
                    className="mt-4 bg-blue-600 hover:bg-blue-700"
                    onClick={() => setIsCreateDialogOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Brand
                  </Button>
                )}
              </div>
            )}
          </CardContent>
        </Card>
        {}
        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Brand</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateBrand} className="space-y-4">
              <div>
                <Label htmlFor="edit-name">Brand Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter brand name"
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Description (Optional)</Label>
                <Input
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter brand description"
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditingBrand(null);
                    setFormData({ name: '', description: '' });
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateBrandMutation.isPending}
                >
                  {updateBrandMutation.isPending ? 'Updating...' : 'Update Brand'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};
export default AdminBrands;
