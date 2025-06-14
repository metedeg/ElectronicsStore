import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Percent, 
  AlertCircle, 
  Calendar,
  Package,
  Clock,
  CheckCircle,
  XCircle,
  Filter,
  RefreshCw
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Label } from '../../ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '../../ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Textarea } from '../../ui/textarea';
import { toast } from 'sonner';
import AdminLayout from '../../components/AdminLayout';
import { adminService } from '../../services/adminService';
import { ProductDiscountResponse, ProductDiscountRequest, ProductResponse } from '../../types';
const AdminDiscounts: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'upcoming' | 'expired'>('all');
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<ProductDiscountResponse | null>(null);
  const [productSearchTerm, setProductSearchTerm] = useState('');
  const [editProductSearchTerm, setEditProductSearchTerm] = useState('');
  const [formData, setFormData] = useState<ProductDiscountRequest>({
    productId: 0,
    discountPercentage: 0,
    description: '',
    startDate: '',
    endDate: '',
  });
  const queryClient = useQueryClient();
  const { data: products } = useQuery<ProductResponse[]>({
    queryKey: ['admin-products-list'],
    queryFn: () => adminService.getAllProductsAdmin(0, 1000).then(res => res.content),
  });
  const { data: discounts, isLoading, error } = useQuery<ProductDiscountResponse[]>({
    queryKey: ['admin-discounts', filterStatus],
    queryFn: () => {
      switch (filterStatus) {
        case 'active':
          return adminService.getActiveDiscounts();
        case 'upcoming':
          return adminService.getUpcomingDiscounts();
        case 'expired':
          return adminService.getExpiredDiscounts();
        default:
          return adminService.getAllDiscounts();
      }
    },
    refetchInterval: 30000, // Refetch every 30 seconds
  });
  const createDiscountMutation = useMutation({
    mutationFn: adminService.createDiscount,
    onSuccess: () => {
      toast.success('Discount created successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-discounts'] });
      setIsCreateDialogOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to create discount');
    },
  });
  const updateDiscountMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: ProductDiscountRequest }) => 
      adminService.updateDiscount(id, data),
    onSuccess: () => {
      toast.success('Discount updated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-discounts'] });
      setIsEditDialogOpen(false);
      setEditingDiscount(null);
      resetForm();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to update discount');
    },
  });
  const deleteDiscountMutation = useMutation({
    mutationFn: adminService.deleteDiscount,
    onSuccess: () => {
      toast.success('Discount deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-discounts'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to delete discount');
    },
  });
  const deactivateDiscountMutation = useMutation({
    mutationFn: adminService.deactivateDiscount,
    onSuccess: () => {
      toast.success('Discount deactivated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-discounts'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to deactivate discount');
    },
  });
  const deactivateExpiredMutation = useMutation({
    mutationFn: adminService.deactivateExpiredDiscounts,
    onSuccess: () => {
      toast.success('Expired discounts deactivated successfully');
      queryClient.invalidateQueries({ queryKey: ['admin-discounts'] });
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to deactivate expired discounts');
    },
  });
  const resetForm = () => {
    setFormData({
      productId: 0,
      discountPercentage: 0,
      description: '',
      startDate: '',
      endDate: '',
    });
    setProductSearchTerm('');
    setEditProductSearchTerm('');
  };
  const handleCreateDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.productId || formData.discountPercentage <= 0 || !formData.startDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (formData.discountPercentage > 100) {
      toast.error('Discount percentage cannot exceed 100%');
      return;
    }
    createDiscountMutation.mutate(formData);
  };
  const handleUpdateDiscount = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDiscount || !formData.productId || formData.discountPercentage <= 0 || !formData.startDate) {
      toast.error('Please fill in all required fields');
      return;
    }
    if (formData.discountPercentage > 100) {
      toast.error('Discount percentage cannot exceed 100%');
      return;
    }
    updateDiscountMutation.mutate({
      id: editingDiscount.id,
      data: formData,
    });
  };
  const handleEditDiscount = (discount: ProductDiscountResponse) => {
    setEditingDiscount(discount);
    setFormData({
      productId: discount.productId,
      discountPercentage: discount.discountPercentage,
      description: discount.description || '',
      startDate: discount.startDate.slice(0, 16), // Format for datetime-local input
      endDate: discount.endDate ? discount.endDate.slice(0, 16) : '',
    });
    setEditProductSearchTerm('');
    setIsEditDialogOpen(true);
  };
  const handleDeleteDiscount = (discount: ProductDiscountResponse) => {
    if (window.confirm(`Are you sure you want to delete the discount for "${discount.productName}"? This action cannot be undone.`)) {
      deleteDiscountMutation.mutate(discount.id);
    }
  };
  const handleDeactivateDiscount = (discount: ProductDiscountResponse) => {
    if (window.confirm(`Are you sure you want to deactivate the discount for "${discount.productName}"?`)) {
      deactivateDiscountMutation.mutate(discount.id);
    }
  };
  const getDiscountStatus = (discount: ProductDiscountResponse) => {
    const now = new Date();
    const startDate = new Date(discount.startDate);
    const endDate = discount.endDate ? new Date(discount.endDate) : null;
    if (!discount.isActive) {
      return { status: 'Inactive', color: 'bg-gray-500', icon: XCircle };
    }
    if (now < startDate) {
      return { status: 'Upcoming', color: 'bg-blue-500', icon: Clock };
    }
    if (endDate && now > endDate) {
      return { status: 'Expired', color: 'bg-red-500', icon: XCircle };
    }
    return { status: 'Active', color: 'bg-green-500', icon: CheckCircle };
  };
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };
  const filteredProducts = products?.filter(product =>
    product.name.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(productSearchTerm.toLowerCase()) ||
    (product.categoryName && product.categoryName.toLowerCase().includes(productSearchTerm.toLowerCase())) ||
    (product.brandName && product.brandName.toLowerCase().includes(productSearchTerm.toLowerCase()))
  ) || [];
  const filteredEditProducts = products?.filter(product =>
    product.name.toLowerCase().includes(editProductSearchTerm.toLowerCase()) ||
    product.description.toLowerCase().includes(editProductSearchTerm.toLowerCase()) ||
    (product.categoryName && product.categoryName.toLowerCase().includes(editProductSearchTerm.toLowerCase())) ||
    (product.brandName && product.brandName.toLowerCase().includes(editProductSearchTerm.toLowerCase()))
  ) || [];
  const filteredDiscounts = discounts?.filter(discount =>
    discount.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    discount.description?.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Percent className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Loading discounts...</p>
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load discounts</h3>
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
            <h1 className="text-3xl font-bold text-gray-900">Discount Management</h1>
            <p className="text-gray-600">Manage product discounts and promotions</p>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              onClick={() => deactivateExpiredMutation.mutate()}
              disabled={deactivateExpiredMutation.isPending}
            >
              <RefreshCw className="mr-2 h-4 w-4" />
              Clean Expired
            </Button>
            <Dialog open={isCreateDialogOpen} onOpenChange={(open) => {
              setIsCreateDialogOpen(open);
              if (!open) {
                setProductSearchTerm('');
              }
            }}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="mr-2 h-4 w-4" />
                  Add Discount
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Create New Discount</DialogTitle>
                </DialogHeader>
                <form onSubmit={handleCreateDiscount} className="space-y-4">
                  <div>
                    <Label htmlFor="productId">Product</Label>
                    <div className="space-y-2">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                        <Input
                          className="pl-10"
                          placeholder="Search products..."
                          value={productSearchTerm}
                          onChange={(e) => setProductSearchTerm(e.target.value)}
                        />
                      </div>
                      <Select
                        value={formData.productId.toString()}
                        onValueChange={(value) => setFormData({ ...formData, productId: parseInt(value) })}
                        required
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select a product" />
                        </SelectTrigger>
                        <SelectContent className="max-h-60">
                          {filteredProducts.length === 0 ? (
                            <div className="p-2 text-sm text-gray-500">
                              {productSearchTerm ? 'No products found matching your search.' : 'No products available.'}
                            </div>
                          ) : (
                            filteredProducts.map((product) => (
                              <SelectItem key={product.id} value={product.id.toString()}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{product.name}</span>
                                  <span className="text-xs text-gray-500">
                                    {product.categoryName} • {product.brandName} • ${product.price}
                                  </span>
                                </div>
                              </SelectItem>
                            ))
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="discountPercentage">Discount Percentage (%)</Label>
                    <Input
                      id="discountPercentage"
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={formData.discountPercentage}
                      onChange={(e) => setFormData({ ...formData, discountPercentage: parseFloat(e.target.value) })}
                      placeholder="Enter discount percentage"
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="description">Description (Optional)</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Enter discount description"
                    />
                  </div>
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input
                      id="startDate"
                      type="datetime-local"
                      value={formData.startDate}
                      onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="endDate">End Date (Optional)</Label>
                    <Input
                      id="endDate"
                      type="datetime-local"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setIsCreateDialogOpen(false);
                        setProductSearchTerm('');
                      }}
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={createDiscountMutation.isPending}
                    >
                      {createDiscountMutation.isPending ? 'Creating...' : 'Create'}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>
        {}
        <Card>
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    className="pl-10"
                    placeholder="Search discounts..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Select value={filterStatus} onValueChange={(value: any) => setFilterStatus(value)}>
                  <SelectTrigger className="w-40">
                    <Filter className="mr-2 h-4 w-4" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Discounts</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="upcoming">Upcoming</SelectItem>
                    <SelectItem value="expired">Expired</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
        {}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Discounts</CardTitle>
              <Percent className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{discounts?.length || 0}</div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Discounts</CardTitle>
              <CheckCircle className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600">
                {discounts?.filter(d => d.isCurrentlyActive).length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming</CardTitle>
              <Clock className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-600">
                {discounts?.filter(d => {
                  const now = new Date();
                  const startDate = new Date(d.startDate);
                  return d.isActive && now < startDate;
                }).length || 0}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Expired</CardTitle>
              <XCircle className="h-4 w-4 text-red-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600">
                {discounts?.filter(d => {
                  const now = new Date();
                  const endDate = d.endDate ? new Date(d.endDate) : null;
                  return endDate && now > endDate;
                }).length || 0}
              </div>
            </CardContent>
          </Card>
        </div>
        {}
        <Card>
          <CardHeader>
            <CardTitle>Discounts ({filteredDiscounts.length})</CardTitle>
          </CardHeader>
          <CardContent>
            {filteredDiscounts.length === 0 ? (
              <div className="text-center py-12">
                <Percent className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No discounts found</h3>
                <p className="text-gray-600">
                  {searchTerm ? 'Try adjusting your search criteria.' : 'Start by creating your first discount.'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredDiscounts.map((discount) => {
                  const statusInfo = getDiscountStatus(discount);
                  const StatusIcon = statusInfo.icon;
                  return (
                    <div
                      key={discount.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="flex-shrink-0">
                          <Package className="h-8 w-8 text-gray-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center space-x-2">
                            <h3 className="text-lg font-medium text-gray-900 truncate">
                              {discount.productName}
                            </h3>
                            <Badge variant="outline" className={`${statusInfo.color} text-white`}>
                              <StatusIcon className="mr-1 h-3 w-3" />
                              {statusInfo.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-500 truncate">
                            {discount.description || 'No description'}
                          </p>
                          <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                            <div className="flex items-center">
                              <Percent className="mr-1 h-4 w-4" />
                              {discount.discountPercentage}% off
                            </div>
                            <div className="flex items-center">
                              <Calendar className="mr-1 h-4 w-4" />
                              {formatDate(discount.startDate)}
                              {discount.endDate && ` - ${formatDate(discount.endDate)}`}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditDiscount(discount)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        {discount.isActive && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeactivateDiscount(discount)}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteDiscount(discount)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
        {}
        <Dialog open={isEditDialogOpen} onOpenChange={(open) => {
          setIsEditDialogOpen(open);
          if (!open) {
            setEditProductSearchTerm('');
            setEditingDiscount(null);
          }
        }}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Discount</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleUpdateDiscount} className="space-y-4">
              <div>
                <Label htmlFor="edit-productId">Product</Label>
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      className="pl-10"
                      placeholder="Search products..."
                      value={editProductSearchTerm}
                      onChange={(e) => setEditProductSearchTerm(e.target.value)}
                    />
                  </div>
                  <Select
                    value={formData.productId.toString()}
                    onValueChange={(value) => setFormData({ ...formData, productId: parseInt(value) })}
                    required
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select a product" />
                    </SelectTrigger>
                    <SelectContent className="max-h-60">
                      {filteredEditProducts.length === 0 ? (
                        <div className="p-2 text-sm text-gray-500">
                          {editProductSearchTerm ? 'No products found matching your search.' : 'No products available.'}
                        </div>
                      ) : (
                        filteredEditProducts.map((product) => (
                          <SelectItem key={product.id} value={product.id.toString()}>
                            <div className="flex flex-col">
                              <span className="font-medium">{product.name}</span>
                              <span className="text-xs text-gray-500">
                                {product.categoryName} • {product.brandName} • ${product.price}
                              </span>
                            </div>
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-discountPercentage">Discount Percentage (%)</Label>
                <Input
                  id="edit-discountPercentage"
                  type="number"
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.discountPercentage}
                  onChange={(e) => setFormData({ ...formData, discountPercentage: parseFloat(e.target.value) })}
                  placeholder="Enter discount percentage"
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-description">Description (Optional)</Label>
                <Textarea
                  id="edit-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Enter discount description"
                />
              </div>
              <div>
                <Label htmlFor="edit-startDate">Start Date</Label>
                <Input
                  id="edit-startDate"
                  type="datetime-local"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-endDate">End Date (Optional)</Label>
                <Input
                  id="edit-endDate"
                  type="datetime-local"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                />
              </div>
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditDialogOpen(false);
                    setEditProductSearchTerm('');
                    setEditingDiscount(null);
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={updateDiscountMutation.isPending}
                >
                  {updateDiscountMutation.isPending ? 'Updating...' : 'Update'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};
export default AdminDiscounts;
