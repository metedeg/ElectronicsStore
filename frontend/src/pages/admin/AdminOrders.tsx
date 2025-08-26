import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, Package, AlertCircle, Edit, ChevronDown, ChevronRight, Truck, X, MapPin, Phone, CreditCard, Tag, Calendar, User, ShoppingBag, Star } from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../../ui/dialog';
import { toast } from 'sonner';
import AdminLayout from '../../components/AdminLayout';
import { adminService } from '../../services/adminService';
import { OrderResponse } from '../../types';
import { Label } from '../../ui/label';
const AdminOrders: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [isStatusDialogOpen, setIsStatusDialogOpen] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<number | null>(null);
  const queryClient = useQueryClient();
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(0); // Reset to first page when searching
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);
  const { data: ordersData, isLoading, error } = useQuery({
    queryKey: ['admin-orders', currentPage, statusFilter, debouncedSearch],
    queryFn: () => adminService.getAllOrders(currentPage, 10, statusFilter || undefined, debouncedSearch || undefined),
  });
  const updateOrderStatusMutation = useMutation({
    mutationFn: ({ orderId, status }: { orderId: number; status: string }) =>
      adminService.updateOrderStatus(orderId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      setIsStatusDialogOpen(false);
      setSelectedOrder(null);
      setNewStatus('');
      toast.success('Order status updated successfully!');
    },
    onError: () => {
      toast.error('Failed to update order status');
    }
  });
  const quickCancelMutation = useMutation({
    mutationFn: (orderId: number) => adminService.quickCancelOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order cancelled successfully!');
    },
    onError: () => {
      toast.error('Failed to cancel order');
    }
  });
  const quickDeliverMutation = useMutation({
    mutationFn: (orderId: number) => adminService.quickDeliverOrder(orderId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-orders'] });
      toast.success('Order marked as delivered!');
    },
    onError: () => {
      toast.error('Failed to mark order as delivered');
    }
  });
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
  };
  const handleUpdateStatus = (order: OrderResponse) => {
    setSelectedOrder(order);
    setNewStatus(order.status);
    setIsStatusDialogOpen(true);
  };
  const handleStatusSubmit = () => {
    if (selectedOrder && newStatus) {
      updateOrderStatusMutation.mutate({
        orderId: selectedOrder.id,
        status: newStatus
      });
    }
  };
  const handleQuickCancel = (orderId: number) => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      quickCancelMutation.mutate(orderId);
    }
  };
  const handleQuickDeliver = (orderId: number) => {
    if (window.confirm('Are you sure you want to mark this order as delivered?')) {
      quickDeliverMutation.mutate(orderId);
    }
  };
  const toggleOrderExpansion = (orderId: number) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };
  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      case 'shipped':
        return 'bg-blue-100 text-blue-800';
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(amount);
  };
  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <Package className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Loading orders...</p>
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
          <h3 className="text-lg font-medium text-gray-900 mb-2">Failed to load orders</h3>
          <p className="text-gray-600">Please try refreshing the page.</p>
        </div>
      </AdminLayout>
    );
  }
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
            <p className="text-gray-600">Manage customer orders</p>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Orders</CardTitle>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Package className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{ordersData?.totalElements || 0}</div>
              <p className="text-xs text-blue-600 mt-1">
                {ordersData?.totalElements === 1 ? 'order' : 'orders'} in system
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">Delivered</CardTitle>
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <Truck className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">
                {ordersData?.content?.filter(order => order.status === 'DELIVERED').length || 0}
              </div>
              <p className="text-xs text-green-600 mt-1">completed orders</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-yellow-700">Pending</CardTitle>
              <div className="w-8 h-8 bg-yellow-500 rounded-full flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-yellow-900">
                {ordersData?.content?.filter(order => order.status === 'PENDING').length || 0}
              </div>
              <p className="text-xs text-yellow-600 mt-1">awaiting processing</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">Revenue</CardTitle>
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <Star className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">
                {formatCurrency(ordersData?.content?.reduce((sum, order) => sum + order.totalAmount, 0) || 0)}
              </div>
              <p className="text-xs text-purple-600 mt-1">total value</p>
            </CardContent>
          </Card>
        </div>
        {}
        <Card className="shadow-md border-0 bg-white">
          <CardContent className="pt-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <form onSubmit={handleSearch} className="flex-1">
                <div className="flex gap-2">
                  <Input
                    placeholder="Search by customer name, email, or order ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 border-gray-300 focus:border-blue-500 focus:ring-blue-500"
                  />
                  <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                    <Search className="h-4 w-4 mr-2" />
                    Search
                  </Button>
                </div>
              </form>
              <div className="flex gap-2">
                <div className="flex items-center gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-48 border-gray-300 focus:border-blue-500">
                      <SelectValue placeholder="All statuses" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PENDING">Pending</SelectItem>
                      <SelectItem value="SHIPPED">Shipped</SelectItem>
                      <SelectItem value="DELIVERED">Delivered</SelectItem>
                      <SelectItem value="CANCELLED">Cancelled</SelectItem>
                    </SelectContent>
                  </Select>
                  {statusFilter && (
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={() => setStatusFilter('')}
                      className="px-2 hover:bg-gray-100"
                    >
                      All
                    </Button>
                  )}
                </div>
                {(statusFilter || debouncedSearch) && (
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setStatusFilter('');
                      setSearchTerm('');
                      setDebouncedSearch('');
                    }}
                    className="border-gray-300 hover:bg-gray-50"
                  >
                    Clear All Filters
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
        {}
        <Card className="shadow-lg border-0 bg-white">
          <CardHeader className="bg-gradient-to-r from-gray-50 to-white border-b">
            <CardTitle className="flex items-center text-xl font-semibold text-gray-800">
              <ShoppingBag className="h-6 w-6 mr-2 text-blue-600" />
              Orders (Recent to Past)
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Manage and track customer orders with real-time updates
            </p>
          </CardHeader>
          <CardContent className="p-0">
            {}
            <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
              <div className="grid grid-cols-12 gap-4 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                <div className="col-span-1"></div>
                <div className="col-span-4">Order & Customer</div>
                <div className="col-span-2">Date & Time</div>
                <div className="col-span-2 text-right">Amount & Payment</div>
                <div className="col-span-2">Status</div>
                <div className="col-span-1 text-right">Actions</div>
              </div>
            </div>
            <div className="space-y-0">
              {ordersData?.content?.map((order: OrderResponse, index) => (
                <div key={order.id} className={`border-0 overflow-hidden ${index !== ordersData.content.length - 1 ? 'border-b border-gray-100' : ''}`}>
                  {}
                  <div className="p-4 hover:bg-gray-50 transition-colors duration-150">
                    <div className="grid grid-cols-12 gap-4 items-center">
                      {}
                      <div className="col-span-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleOrderExpansion(order.id)}
                          className="p-2 h-10 w-10 rounded-full hover:bg-blue-50 border-2 border-transparent hover:border-blue-200 transition-all duration-200"
                          title={expandedOrderId === order.id ? "Collapse order details" : "Expand order details"}
                        >
                          {expandedOrderId === order.id ? (
                            <ChevronDown className="h-5 w-5 text-blue-600" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-blue-600" />
                          )}
                        </Button>
                      </div>
                      {}
                      <div className="col-span-4">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                            <Package className="h-4 w-4 text-blue-600" />
                          </div>
                          <div>
                            <div className="flex items-center space-x-2">
                              <p className="font-semibold text-base text-gray-900">Order #{order.id}</p>
                              <Badge variant="outline" className="text-xs px-2 py-0.5">
                                {order.items.length} item{order.items.length !== 1 ? 's' : ''}
                              </Badge>
                              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full cursor-pointer hover:bg-blue-100 transition-colors" 
                                    onClick={() => toggleOrderExpansion(order.id)}>
                                {expandedOrderId === order.id ? 'Hide Details' : 'View Details'}
                              </span>
                            </div>
                            <div className="flex items-center space-x-2 text-xs text-gray-500 mt-0.5">
                              <User className="h-3 w-3" />
                              <span className="font-medium">{order.customerName}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      {}
                      <div className="col-span-2">
                        <div className="flex items-center text-sm text-gray-600">
                          <Calendar className="h-3 w-3 mr-1" />
                          <div>
                            <p className="text-sm font-medium">{new Date(order.orderDate).toLocaleDateString('en-US', { 
                              month: 'short', 
                              day: 'numeric'
                            })}</p>
                            <p className="text-xs text-gray-500">{new Date(order.orderDate).toLocaleTimeString('en-US', {
                              hour: '2-digit',
                              minute: '2-digit'
                            })}</p>
                          </div>
                        </div>
                      </div>
                      {}
                      <div className="col-span-2 text-right">
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(order.totalAmount)}</p>
                        <p className="text-xs text-gray-500 flex items-center justify-end">
                          <CreditCard className="h-3 w-3 mr-1" />
                          {order.payment.method.replace('_', ' ')}
                        </p>
                      </div>
                      {}
                      <div className="col-span-2">
                        <div className="flex flex-col items-start space-y-1">
                          <Badge className={`${getStatusColor(order.status)} px-2 py-1 text-xs font-medium`}>
                            {order.status}
                          </Badge>
                          {order.coupon && (
                            <Badge variant="secondary" className="text-xs px-2 py-0.5">
                              <Tag className="h-3 w-3 mr-1" />
                              Coupon
                            </Badge>
                          )}
                        </div>
                      </div>
                      {}
                      <div className="col-span-1 text-right">
                        <div className="flex flex-col space-y-1">
                          {order.status === 'PENDING' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuickCancel(order.id)}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200 text-xs h-7"
                              disabled={quickCancelMutation.isPending}
                            >
                              <X className="h-3 w-3 mr-1" />
                              Cancel
                            </Button>
                          )}
                          {order.status === 'SHIPPED' && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleQuickDeliver(order.id)}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50 border-green-200 text-xs h-7"
                              disabled={quickDeliverMutation.isPending}
                            >
                              <Truck className="h-3 w-3 mr-1" />
                              Deliver
                            </Button>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleUpdateStatus(order)}
                            className="hover:bg-blue-50 border-blue-200 text-xs h-7"
                          >
                            <Edit className="h-3 w-3 mr-1" />
                            Status
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {}
                  {expandedOrderId === order.id && (
                    <div className="p-6 border-t bg-white">
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {}
                        <div className="lg:col-span-1 space-y-4">
                          {}
                          <Card className="shadow-sm border-l-4 border-l-green-500">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm font-semibold flex items-center text-green-700">
                                <MapPin className="h-4 w-4 mr-2" />
                                Shipping Address
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <div className="text-sm space-y-2">
                                <p className="font-medium text-gray-900">{order.shippingAddress.fullName}</p>
                                <p className="text-gray-600">{order.shippingAddress.addressLine}</p>
                                <p className="text-gray-600">{order.shippingAddress.neighborhood}, {order.shippingAddress.street}</p>
                                <p className="text-gray-600">{order.shippingAddress.district}, {order.shippingAddress.city} {order.shippingAddress.postalCode}</p>
                                <p className="flex items-center text-blue-600 font-medium">
                                  <Phone className="h-4 w-4 mr-2" />
                                  {order.shippingAddress.phone}
                                </p>
                              </div>
                            </CardContent>
                          </Card>
                          {}
                          <Card className="shadow-sm border-l-4 border-l-blue-500">
                            <CardHeader className="pb-3">
                              <CardTitle className="text-sm font-semibold flex items-center text-blue-700">
                                <CreditCard className="h-4 w-4 mr-2" />
                                Payment Information
                              </CardTitle>
                            </CardHeader>
                            <CardContent className="pt-0">
                              <div className="text-sm space-y-2">
                                <div className="flex items-center justify-between">
                                  <span className="text-gray-600">Method:</span>
                                  <span className="font-medium">{order.payment.method.replace('_', ' ')}</span>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-gray-600">Status:</span>
                                  <Badge variant={order.payment.status === 'COMPLETED' ? 'default' : 'secondary'} className="text-xs">
                                    {order.payment.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center justify-between">
                                  <span className="text-gray-600">Amount:</span>
                                  <span className="font-bold text-lg">{formatCurrency(order.payment.amount)}</span>
                                </div>
                                {order.payment.transactionId && (
                                  <div className="pt-2 border-t">
                                    <p className="text-xs text-gray-500">Transaction ID:</p>
                                    <p className="font-mono text-xs bg-gray-100 px-2 py-1 rounded mt-1">{order.payment.transactionId}</p>
                                  </div>
                                )}
                              </div>
                            </CardContent>
                          </Card>
                          {}
                          {order.coupon && (
                            <Card className="shadow-sm border-l-4 border-l-purple-500">
                              <CardHeader className="pb-3">
                                <CardTitle className="text-sm font-semibold flex items-center text-purple-700">
                                  <Tag className="h-4 w-4 mr-2" />
                                  Coupon Applied
                                </CardTitle>
                              </CardHeader>
                              <CardContent className="pt-0">
                                <div className="text-sm space-y-2">
                                  <div className="flex items-center space-x-2">
                                    <span className="text-gray-600">Code:</span>
                                    <span className="font-mono bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs font-bold">
                                      {order.coupon.code}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Type:</span>
                                    <span className="font-medium">{order.coupon.discountType}</span>
                                  </div>
                                  <div className="flex items-center justify-between">
                                    <span className="text-gray-600">Discount:</span>
                                    <span className="font-bold text-purple-600">
                                      {order.coupon.discountType === 'PERCENTAGE' 
                                        ? `${order.coupon.discountValue}%` 
                                        : formatCurrency(order.coupon.discountValue)}
                                    </span>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          )}
                        </div>
                        {}
                        <div className="lg:col-span-2">
                          <Card className="shadow-sm">
                            <CardHeader>
                              <CardTitle className="flex items-center text-gray-800">
                                <ShoppingBag className="h-5 w-5 mr-2" />
                                Order Items ({order.items.length})
                              </CardTitle>
                            </CardHeader>
                            <CardContent>
                              <div className="space-y-4">
                                {order.items.map((item, index) => (
                                  <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-xl border hover:shadow-md transition-all duration-200">
                                    {}
                                    <div className="w-16 h-16 bg-white rounded-lg border-2 border-gray-200 flex items-center justify-center overflow-hidden">
                                      {item.product.imageUrl ? (
                                        <img 
                                          src={item.product.imageUrl} 
                                          alt={item.product.name}
                                          className="w-full h-full object-contain"
                                          onError={(e) => {
                                            e.currentTarget.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21,15 16,10 5,21"/></svg>';
                                          }}
                                        />
                                      ) : (
                                        <Package className="h-8 w-8 text-gray-400" />
                                      )}
                                    </div>
                                    {}
                                    <div className="flex-1">
                                      <h4 className="font-semibold text-gray-900">{item.product.name}</h4>
                                      <div className="flex items-center space-x-4 mt-1">
                                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                                          <span>Price:</span>
                                          <span className="font-medium">{formatCurrency(item.unitPrice)}</span>
                                        </div>
                                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                                          <span>Qty:</span>
                                          <Badge variant="outline" className="text-xs">
                                            {item.quantity}
                                          </Badge>
                                        </div>
                                        {item.product.categoryName && (
                                          <Badge variant="secondary" className="text-xs">
                                            {item.product.categoryName}
                                          </Badge>
                                        )}
                                      </div>
                                    </div>
                                    {}
                                    <div className="text-right">
                                      <p className="text-lg font-bold text-gray-900">{formatCurrency(item.totalPrice)}</p>
                                      <p className="text-xs text-gray-500">{formatCurrency(item.unitPrice)} × {item.quantity}</p>
                                    </div>
                                  </div>
                                ))}
                                {}
                                <div className="border-t pt-4 mt-4">
                                  <div className="flex justify-between items-center">
                                    <span className="text-lg font-semibold text-gray-700">Order Total:</span>
                                    <span className="text-2xl font-bold text-gray-900">{formatCurrency(order.totalAmount)}</span>
                                  </div>
                                  {order.coupon && (
                                    <div className="flex justify-between items-center text-sm text-purple-600 mt-1">
                                      <span>Discount Applied:</span>
                                      <span className="font-medium">
                                        -{order.coupon.discountType === 'PERCENTAGE' 
                                          ? `${order.coupon.discountValue}%` 
                                          : formatCurrency(order.coupon.discountValue)}
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {ordersData?.content?.length === 0 && (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Package className="h-12 w-12 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No orders found</h3>
                  <p className="text-gray-600 max-w-md mx-auto">
                    {debouncedSearch || statusFilter 
                      ? 'No orders match your current search criteria. Try adjusting your filters or search terms.' 
                      : 'There are no orders in the system yet. Orders will appear here once customers start placing them.'}
                  </p>
                  {(debouncedSearch || statusFilter) && (
                    <Button 
                      variant="outline" 
                      className="mt-4"
                      onClick={() => {
                        setStatusFilter('');
                        setSearchTerm('');
                        setDebouncedSearch('');
                      }}
                    >
                      Clear Filters
                    </Button>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
        {}
        {ordersData && ordersData.totalPages > 1 && (
          <div className="flex justify-center space-x-2">
            <Button
              variant="outline"
              onClick={() => setCurrentPage(currentPage - 1)}
              disabled={currentPage === 0}
            >
              Previous
            </Button>
            <span className="flex items-center px-4">
              Page {currentPage + 1} of {ordersData.totalPages}
            </span>
            <Button
              variant="outline"
              onClick={() => setCurrentPage(currentPage + 1)}
              disabled={currentPage >= ordersData.totalPages - 1}
            >
              Next
            </Button>
          </div>
        )}
      </div>
      {}
      {isStatusDialogOpen && (
        <Dialog open={isStatusDialogOpen} onOpenChange={setIsStatusDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Update Order Status</DialogTitle>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="status">Order Status</Label>
                <Select value={newStatus} onValueChange={setNewStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PENDING">Pending</SelectItem>
                    <SelectItem value="SHIPPED">Shipped</SelectItem>
                    <SelectItem value="DELIVERED">Delivered</SelectItem>
                    <SelectItem value="CANCELLED">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {selectedOrder && (
                <div className="text-sm text-gray-600">
                  <p><strong>Order ID:</strong> #{selectedOrder.id}</p>
                  <p><strong>Customer:</strong> {selectedOrder.customerName}</p>
                  <p><strong>Current Status:</strong> {selectedOrder.status}</p>
                </div>
              )}
            </div>
            <div className="flex items-center justify-end gap-4">
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => setIsStatusDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                onClick={handleStatusSubmit}
                disabled={updateOrderStatusMutation.isPending}
              >
                {updateOrderStatusMutation.isPending ? 'Updating...' : 'Update Status'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </AdminLayout>
  );
};
export default AdminOrders;
