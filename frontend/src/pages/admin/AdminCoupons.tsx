import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Plus, Search, Edit, Trash2, Gift, Tag, Percent, DollarSign, Calendar, Users, TrendingUp, Star, AlertCircle } from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Label } from '../../ui/label';
import { toast } from 'sonner';
import AdminLayout from '../../components/AdminLayout';
import AdminErrorFallback from '../../components/AdminErrorFallback';
import { adminService } from '../../services/adminService';
interface Coupon {
  id: number;
  code: string;
  discountType: string;
  discountValue: number;
  minimumOrderAmount: number;
  maxUsageCount: number;
  currentUsageCount: number;
  isActive: boolean;
  expiryDate: string;
  createdAt: string;
}
const AdminCoupons: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    discountType: 'PERCENTAGE' as 'PERCENTAGE' | 'FIXED_AMOUNT',
    discountValue: '',
    minimumOrderAmount: '',
    usageLimit: '',
    expiryDate: '',
    active: true,
  });
  const queryClient = useQueryClient();
  const { data: coupons, isLoading, error } = useQuery<Coupon[]>({
    queryKey: ['admin-coupons'],
    queryFn: adminService.getAllCouponsAdmin,
  });
  const createCouponMutation = useMutation({
    mutationFn: adminService.createCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon created successfully');
      setIsCreateModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to create coupon';
      toast.error(errorMessage);
      console.error('Create coupon error:', error);
    },
  });
  const updateCouponMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: any }) => adminService.updateCoupon(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon updated successfully');
      setIsEditModalOpen(false);
      setEditingCoupon(null);
      resetForm();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to update coupon';
      toast.error(errorMessage);
      console.error('Update coupon error:', error);
    },
  });
  const deleteCouponMutation = useMutation({
    mutationFn: adminService.deleteCoupon,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-coupons'] });
      toast.success('Coupon deleted successfully');
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to delete coupon';
      toast.error(errorMessage);
      console.error('Delete coupon error:', error);
    },
  });
  const resetForm = () => {
    setFormData({
      code: '',
      discountType: 'PERCENTAGE',
      discountValue: '',
      minimumOrderAmount: '',
      usageLimit: '',
      expiryDate: '',
      active: true,
    });
  };
  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.code.trim()) {
      toast.error('Coupon code is required');
      return;
    }
    if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
      toast.error('Discount value must be greater than 0');
      return;
    }
    if (formData.discountType === 'PERCENTAGE' && parseFloat(formData.discountValue) > 100) {
      toast.error('Discount percentage cannot exceed 100%');
      return;
    }
    if (formData.minimumOrderAmount && parseFloat(formData.minimumOrderAmount) < 0) {
      toast.error('Minimum order amount cannot be negative');
      return;
    }
    if (formData.usageLimit && parseInt(formData.usageLimit) < 1) {
      toast.error('Usage limit must be at least 1');
      return;
    }
    if (!formData.expiryDate) {
      toast.error('Expiry date is required');
      return;
    }
    const expiryDate = new Date(formData.expiryDate);
    if (expiryDate <= new Date()) {
      toast.error('Expiry date must be in the future');
      return;
    }
    const payload: any = {
      code: formData.code.trim().toUpperCase(),
      expiryDate: formData.expiryDate,
      active: formData.active,
    };
    if (formData.discountType === 'PERCENTAGE') {
      payload.discountPercentage = parseInt(formData.discountValue);
    } else {
      payload.discountAmount = parseFloat(formData.discountValue);
    }
    if (formData.minimumOrderAmount) {
      payload.minimumOrderAmount = parseFloat(formData.minimumOrderAmount);
    }
    if (formData.usageLimit) {
      payload.usageLimit = parseInt(formData.usageLimit);
    }
    createCouponMutation.mutate(payload);
  };
  const handleEditCoupon = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    const discountPercentage = coupon.discountType === 'PERCENTAGE' ? coupon.discountValue : null;
    const discountAmount = coupon.discountType === 'FIXED_AMOUNT' ? coupon.discountValue : null;
    const minimumOrderAmount = coupon.minimumOrderAmount;
    const maxUsageCount = coupon.maxUsageCount;
    const expiryDate = coupon.expiryDate;
    setFormData({
      code: coupon.code,
      discountType: coupon.discountType as 'PERCENTAGE' | 'FIXED_AMOUNT',
      discountValue: discountPercentage ? discountPercentage.toString() : (discountAmount?.toString() || ''),
      minimumOrderAmount: minimumOrderAmount?.toString() || '',
      usageLimit: maxUsageCount?.toString() || '',
      expiryDate: expiryDate ? expiryDate.split('T')[0] : '', // Format for date input
      active: coupon.isActive,
    });
    setIsEditModalOpen(true);
  };
  const handleUpdateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoupon) return;
    if (!formData.code.trim()) {
      toast.error('Coupon code is required');
      return;
    }
    if (!formData.discountValue || parseFloat(formData.discountValue) <= 0) {
      toast.error('Discount value must be greater than 0');
      return;
    }
    if (formData.discountType === 'PERCENTAGE' && parseFloat(formData.discountValue) > 100) {
      toast.error('Discount percentage cannot exceed 100%');
      return;
    }
    if (formData.minimumOrderAmount && parseFloat(formData.minimumOrderAmount) < 0) {
      toast.error('Minimum order amount cannot be negative');
      return;
    }
    if (formData.usageLimit && parseInt(formData.usageLimit) < 1) {
      toast.error('Usage limit must be at least 1');
      return;
    }
    if (!formData.expiryDate) {
      toast.error('Expiry date is required');
      return;
    }
    const payload: any = {
      code: formData.code.trim().toUpperCase(),
      expiryDate: formData.expiryDate,
      active: formData.active,
    };
    if (formData.discountType === 'PERCENTAGE') {
      payload.discountPercentage = parseInt(formData.discountValue);
      payload.discountAmount = null;
    } else {
      payload.discountAmount = parseFloat(formData.discountValue);
      payload.discountPercentage = null;
    }
    if (formData.minimumOrderAmount) {
      payload.minimumOrderAmount = parseFloat(formData.minimumOrderAmount);
    } else {
      payload.minimumOrderAmount = null;
    }
    if (formData.usageLimit) {
      payload.usageLimit = parseInt(formData.usageLimit);
    } else {
      payload.usageLimit = null;
    }
    updateCouponMutation.mutate({
      id: editingCoupon.id,
      data: payload,
    });
  };
  const handleDeleteCoupon = (coupon: Coupon) => {
    if (window.confirm(`Are you sure you want to delete coupon "${coupon.code}"? This action cannot be undone.`)) {
      deleteCouponMutation.mutate(coupon.id);
    }
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };
  const filteredCoupons = coupons?.filter(coupon =>
    coupon.code.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];
  const formatDiscount = (coupon: Coupon) => {
    const discountPercentage = coupon.discountType === 'PERCENTAGE' ? coupon.discountValue : null;
    const discountAmount = coupon.discountType === 'FIXED_AMOUNT' ? coupon.discountValue : null;
    if (discountPercentage) {
      return `${discountPercentage}%`;
    } else if (discountAmount) {
      return `$${discountAmount}`;
    }
    return '-';
  };
  const formatMinAmount = (coupon: Coupon) => {
    const minimumOrderAmount = coupon.minimumOrderAmount;
    return minimumOrderAmount ? `$${minimumOrderAmount}` : '-';
  };
  const formatUsage = (coupon: Coupon) => {
    const usedCount = coupon.currentUsageCount || 0;
    const usageLimit = coupon.maxUsageCount;
    return `${usedCount}/${usageLimit || '∞'}`;
  };
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Gift className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Loading coupons...</p>
          </div>
        </div>
      </AdminLayout>
    );
  }
  if (error) {
    return (
      <AdminLayout>
        <AdminErrorFallback
          title="Failed to load coupons"
          message={error?.message || 'The coupons endpoint is currently experiencing issues.'}
          onRetry={() => queryClient.invalidateQueries({ queryKey: ['admin-coupons'] })}
        />
      </AdminLayout>
    );
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Coupon Management</h1>
            <p className="text-gray-600">Manage discount coupons</p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Coupon
          </Button>
        </div>
        {}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Coupons</CardTitle>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Gift className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{coupons?.length || 0}</div>
              <p className="text-xs text-blue-600 mt-1">
                {(coupons?.length || 0) === 1 ? 'coupon' : 'coupons'} created
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Active Coupons</CardTitle>
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">
                {coupons?.filter(coupon => {
                  const expiryDate = coupon.expiryDate;
                  return coupon.isActive && expiryDate && new Date(expiryDate) > new Date();
                }).length || 0}
              </div>
              <p className="text-xs text-green-600 mt-1">currently available</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Total Uses</CardTitle>
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <Users className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">
                {coupons?.reduce((sum, coupon) => {
                  const usedCount = coupon.currentUsageCount || 0;
                  return sum + usedCount;
                }, 0) || 0}
              </div>
              <p className="text-xs text-purple-600 mt-1">times redeemed</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Expired</CardTitle>
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">
                {coupons?.filter(coupon => {
                  const expiryDate = coupon.expiryDate;
                  return expiryDate && new Date(expiryDate) <= new Date();
                }).length || 0}
              </div>
              <p className="text-xs text-red-600 mt-1">past expiry date</p>
            </CardContent>
          </Card>
        </div>
        <Card className="shadow-md border-0 bg-white">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search coupons..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                />
              </div>
              <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </form>
          </CardContent>
        </Card>
        <Card className="shadow-lg border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b">
            <CardTitle className="flex items-center text-xl font-semibold text-gray-800">
              <Gift className="h-6 w-6 mr-2 text-blue-600" />
              Coupons
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Manage discount coupons and promotional codes
            </p>
          </CardHeader>
          <CardContent>
            {filteredCoupons.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Gift className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No coupons found</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  {searchTerm 
                    ? `No coupons match your search for "${searchTerm}". Try adjusting your search terms.` 
                    : 'No coupons created yet. Create your first coupon to start offering discounts.'}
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
                    onClick={() => setIsCreateModalOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Coupon
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Code</th>
                      <th className="text-left py-3 px-4">Discount</th>
                      <th className="text-left py-3 px-4">Min Amount</th>
                      <th className="text-left py-3 px-4">Usage</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Expiry</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCoupons.map((coupon) => (
                      <tr key={coupon.id} className="border-b hover:bg-gradient-to-r hover:from-gray-50 hover:to-white transition-all duration-200">
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Tag className="h-4 w-4 text-purple-500" />
                            <span className="font-mono font-bold text-gray-900 bg-gray-100 px-2 py-1 rounded">
                              {coupon.code}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            {coupon.discountType === 'PERCENTAGE' ? (
                              <>
                                <Percent className="h-4 w-4 text-green-500" />
                                <span className="font-semibold text-green-600">{formatDiscount(coupon)}</span>
                              </>
                            ) : (
                              <>
                                <DollarSign className="h-4 w-4 text-green-500" />
                                <span className="font-semibold text-green-600">{formatDiscount(coupon)}</span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="text-gray-600">{formatMinAmount(coupon)}</span>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Users className="h-4 w-4 text-blue-500" />
                            <span className="text-gray-600">{formatUsage(coupon)}</span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge 
                            variant={coupon.isActive ? 'default' : 'destructive'}
                            className={coupon.isActive 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : 'bg-red-100 text-red-800 border-red-200'
                            }
                          >
                            {coupon.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <Calendar className="h-4 w-4" />
                            <span>
                              {(() => {
                                const expiryDate = coupon.expiryDate;
                                if (!expiryDate) return 'Invalid Date';
                                try {
                                  return new Date(expiryDate).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  });
                                } catch {
                                  return 'Invalid Date';
                                }
                              })()}
                            </span>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditCoupon(coupon)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteCoupon(coupon)}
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
            )}
          </CardContent>
        </Card>
      </div>
      {}
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Coupon</DialogTitle>
            <DialogDescription>
              Enter the details for the new coupon
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateCoupon} className="space-y-4">
            <div>
              <Label htmlFor="code">Coupon Code</Label>
              <Input
                id="code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                placeholder="SAVE20"
                required
              />
            </div>
            <div>
              <Label htmlFor="discountType">Discount Type</Label>
              <select
                id="discountType"
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value as 'PERCENTAGE' | 'FIXED_AMOUNT' })}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="PERCENTAGE">Percentage</option>
                <option value="FIXED_AMOUNT">Fixed Amount</option>
              </select>
            </div>
            <div>
              <Label htmlFor="discountValue">
                Discount Value {formData.discountType === 'PERCENTAGE' ? '(%)' : '($)'}
              </Label>
              <Input
                id="discountValue"
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                min="0"
                max={formData.discountType === 'PERCENTAGE' ? '100' : undefined}
                step={formData.discountType === 'PERCENTAGE' ? '1' : '0.01'}
                required
              />
            </div>
            <div>
              <Label htmlFor="minimumOrderAmount">Minimum Order Amount ($)</Label>
              <Input
                id="minimumOrderAmount"
                type="number"
                value={formData.minimumOrderAmount}
                onChange={(e) => setFormData({ ...formData, minimumOrderAmount: e.target.value })}
                min="0"
                step="0.01"
                placeholder="Optional"
              />
            </div>
            <div>
              <Label htmlFor="usageLimit">Maximum Uses</Label>
              <Input
                id="usageLimit"
                type="number"
                value={formData.usageLimit}
                onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                min="1"
                placeholder="Leave empty for unlimited"
              />
            </div>
            <div>
              <Label htmlFor="expiryDate">Expiry Date</Label>
              <Input
                id="expiryDate"
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="active"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="active">Active</Label>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsCreateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createCouponMutation.isPending}>
                {createCouponMutation.isPending ? 'Creating...' : 'Create Coupon'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Coupon</DialogTitle>
            <DialogDescription>
              Update the details for the coupon
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleUpdateCoupon} className="space-y-4">
            <div>
              <Label htmlFor="edit-code">Coupon Code</Label>
              <Input
                id="edit-code"
                value={formData.code}
                onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-discountType">Discount Type</Label>
              <select
                id="edit-discountType"
                value={formData.discountType}
                onChange={(e) => setFormData({ ...formData, discountType: e.target.value as 'PERCENTAGE' | 'FIXED_AMOUNT' })}
                className="w-full p-2 border border-gray-300 rounded-md"
              >
                <option value="PERCENTAGE">Percentage</option>
                <option value="FIXED_AMOUNT">Fixed Amount</option>
              </select>
            </div>
            <div>
              <Label htmlFor="edit-discountValue">
                Discount Value {formData.discountType === 'PERCENTAGE' ? '(%)' : '($)'}
              </Label>
              <Input
                id="edit-discountValue"
                type="number"
                value={formData.discountValue}
                onChange={(e) => setFormData({ ...formData, discountValue: e.target.value })}
                min="0"
                max={formData.discountType === 'PERCENTAGE' ? '100' : undefined}
                step={formData.discountType === 'PERCENTAGE' ? '1' : '0.01'}
                required
              />
            </div>
            <div>
              <Label htmlFor="edit-minimumOrderAmount">Minimum Order Amount ($)</Label>
              <Input
                id="edit-minimumOrderAmount"
                type="number"
                value={formData.minimumOrderAmount}
                onChange={(e) => setFormData({ ...formData, minimumOrderAmount: e.target.value })}
                min="0"
                step="0.01"
              />
            </div>
            <div>
              <Label htmlFor="edit-usageLimit">Maximum Uses</Label>
              <Input
                id="edit-usageLimit"
                type="number"
                value={formData.usageLimit}
                onChange={(e) => setFormData({ ...formData, usageLimit: e.target.value })}
                min="1"
              />
            </div>
            <div>
              <Label htmlFor="edit-expiryDate">Expiry Date</Label>
              <Input
                id="edit-expiryDate"
                type="date"
                value={formData.expiryDate}
                onChange={(e) => setFormData({ ...formData, expiryDate: e.target.value })}
                min={new Date().toISOString().split('T')[0]}
                required
              />
            </div>
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="edit-active"
                checked={formData.active}
                onChange={(e) => setFormData({ ...formData, active: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="edit-active">Active</Label>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateCouponMutation.isPending}>
                {updateCouponMutation.isPending ? 'Updating...' : 'Update Coupon'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};
export default AdminCoupons;
