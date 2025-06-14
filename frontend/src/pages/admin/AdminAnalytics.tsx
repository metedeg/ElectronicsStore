import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { 
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  ShoppingCart,
  Package,
  DollarSign,
  Activity,
  Eye,
  RefreshCw,
  Download,
  Calendar,
  Target,
  Zap,
  Filter
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Badge } from '../../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Progress } from '../../ui/progress';
import AdminLayout from '../../components/AdminLayout';
import { adminService } from '../../services/adminService';
interface AnalyticsCardProps {
  title: string;
  value: string | number;
  change?: number;
  icon: React.ElementType;
  description?: string;
  trend?: 'up' | 'down' | 'neutral';
}
const AnalyticsCard: React.FC<AnalyticsCardProps> = ({ 
  title, 
  value, 
  change, 
  icon: Icon, 
  description,
  trend = 'neutral'
}) => {
  const getTrendColor = () => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };
  const getTrendIcon = () => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4" />;
      case 'down': return <TrendingDown className="h-4 w-4" />;
      default: return null;
    }
  };
  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
        <Icon className="h-5 w-5 text-gray-400" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-gray-900">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </div>
        {change !== undefined && (
          <div className={`flex items-center space-x-1 text-sm ${getTrendColor()}`}>
            {getTrendIcon()}
            <span>{Math.abs(change)}%</span>
            <span className="text-gray-500">vs last month</span>
          </div>
        )}
        {description && (
          <p className="text-xs text-gray-500 mt-1">{description}</p>
        )}
      </CardContent>
    </Card>
  );
};
const AdminAnalytics: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [activeTab, setActiveTab] = useState('overview');
  const { data: overview, isLoading: overviewLoading } = useQuery({
    queryKey: ['analytics-overview'],
    queryFn: adminService.getAnalyticsOverview,
    refetchInterval: 300000, // Refetch every 5 minutes
  });
  const { data: salesData, isLoading: salesLoading } = useQuery({
    queryKey: ['analytics-sales'],
    queryFn: adminService.getSalesAnalytics,
    enabled: activeTab === 'sales',
  });
  const { data: productData, isLoading: productLoading } = useQuery({
    queryKey: ['analytics-products'],
    queryFn: adminService.getProductAnalytics,
    enabled: activeTab === 'products',
  });
  const { data: userData, isLoading: userLoading } = useQuery({
    queryKey: ['analytics-users'],
    queryFn: adminService.getUserAnalytics,
    enabled: activeTab === 'users',
  });
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };
  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };
  if (overviewLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">Loading analytics data...</p>
          </div>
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
            <h1 className="text-3xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-600">Monitor your business performance and insights</p>
          </div>
          <div className="flex items-center space-x-3">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-32">
                <Calendar className="mr-2 h-4 w-4" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Last 7 days</SelectItem>
                <SelectItem value="30d">Last 30 days</SelectItem>
                <SelectItem value="90d">Last 3 months</SelectItem>
                <SelectItem value="1y">Last year</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
            <Button variant="outline">
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
          </div>
        </div>
        {}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" className="flex items-center space-x-2">
              <Activity className="h-4 w-4" />
              <span>Overview</span>
            </TabsTrigger>
            <TabsTrigger value="sales" className="flex items-center space-x-2">
              <DollarSign className="h-4 w-4" />
              <span>Sales</span>
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center space-x-2">
              <Package className="h-4 w-4" />
              <span>Products</span>
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center space-x-2">
              <Users className="h-4 w-4" />
              <span>Users</span>
            </TabsTrigger>
          </TabsList>
          {}
          <TabsContent value="overview" className="space-y-6">
            {}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <AnalyticsCard
                title="Total Revenue"
                value={formatCurrency(overview?.totalRevenue || 0)}
                change={overview?.revenueGrowth || 0}
                icon={DollarSign}
                trend={overview?.revenueGrowth > 0 ? 'up' : 'down'}
                description="Total sales revenue"
              />
              <AnalyticsCard
                title="Total Orders"
                value={overview?.totalOrders || 0}
                change={overview?.orderGrowth || 0}
                icon={ShoppingCart}
                trend={overview?.orderGrowth > 0 ? 'up' : 'down'}
                description="Number of orders placed"
              />
              <AnalyticsCard
                title="Total Users"
                value={overview?.totalUsers || 0}
                change={overview?.userGrowth || 0}
                icon={Users}
                trend={overview?.userGrowth > 0 ? 'up' : 'down'}
                description="Registered customers"
              />
              <AnalyticsCard
                title="Products"
                value={overview?.totalProducts || 0}
                icon={Package}
                description="Total products in catalog"
              />
            </div>
            {}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Target className="h-5 w-5" />
                    <span>Average Order Value</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatCurrency(overview?.averageOrderValue || 0)}
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Per order average</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Zap className="h-5 w-5" />
                    <span>Active Users</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overview?.activeUsers || 0}
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-500">User Activity</span>
                    <span className="text-sm font-medium">
                      {overview?.totalUsers > 0 
                        ? Math.round((overview.activeUsers / overview.totalUsers) * 100)
                        : 0}%
                    </span>
                  </div>
                  <Progress 
                    value={overview?.totalUsers > 0 
                      ? (overview.activeUsers / overview.totalUsers) * 100
                      : 0} 
                    className="mt-2"
                  />
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Eye className="h-5 w-5" />
                    <span>Support Tickets</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {overview?.supportTickets?.totalTickets || 0}
                  </div>
                  <div className="flex items-center space-x-2 mt-2">
                    <Badge variant="outline" className="text-xs">
                      {overview?.supportTickets?.openTickets || 0} Open
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {overview?.supportTickets?.closedTickets || 0} Closed
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            </div>
            {}
            <Card>
              <CardHeader>
                <CardTitle>Key Insights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <TrendingUp className="h-5 w-5 text-green-600" />
                      <span className="font-medium text-green-800">Revenue Growth</span>
                    </div>
                    <p className="text-sm text-green-700">
                      Revenue has increased by {overview?.revenueGrowth || 0}% compared to last month.
                    </p>
                  </div>
                  <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Users className="h-5 w-5 text-blue-600" />
                      <span className="font-medium text-blue-800">User Acquisition</span>
                    </div>
                    <p className="text-sm text-blue-700">
                      User registrations increased by {overview?.userGrowth || 0}% this month.
                    </p>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <ShoppingCart className="h-5 w-5 text-purple-600" />
                      <span className="font-medium text-purple-800">Order Volume</span>
                    </div>
                    <p className="text-sm text-purple-700">
                      Order volume grew by {overview?.orderGrowth || 0}% compared to last month.
                    </p>
                  </div>
                  <div className="p-4 bg-orange-50 rounded-lg border border-orange-200">
                    <div className="flex items-center space-x-2 mb-2">
                      <Package className="h-5 w-5 text-orange-600" />
                      <span className="font-medium text-orange-800">Inventory Status</span>
                    </div>
                    <p className="text-sm text-orange-700">
                      {overview?.lowStockProducts || 0} products are running low on stock.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
          {}
          <TabsContent value="sales" className="space-y-6">
            {salesLoading ? (
              <div className="text-center py-12">
                <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
                <p className="text-gray-600">Loading sales analytics...</p>
              </div>
            ) : (
              <>
                {}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <AnalyticsCard
                    title="Total Revenue"
                    value={formatCurrency(salesData?.totalRevenue || 0)}
                    icon={DollarSign}
                    description="All-time revenue"
                  />
                  <AnalyticsCard
                    title="Total Orders"
                    value={salesData?.totalOrders || 0}
                    icon={ShoppingCart}
                    description="Total orders placed"
                  />
                  <AnalyticsCard
                    title="Completed Orders"
                    value={salesData?.completedOrders || 0}
                    icon={Target}
                    description="Successfully delivered"
                  />
                  <AnalyticsCard
                    title="Average Order Value"
                    value={formatCurrency(salesData?.averageOrderValue || 0)}
                    icon={TrendingUp}
                    description="Per order average"
                  />
                </div>
                {}
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly Revenue Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">Revenue chart visualization</p>
                        <p className="text-sm text-gray-400">Chart implementation required</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                {}
                <Card>
                  <CardHeader>
                    <CardTitle>Order Status Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {salesData?.orderStatusDistribution && 
                        Object.entries(salesData.orderStatusDistribution).map(([status, count]) => (
                          <div key={status} className="text-center p-4 bg-gray-50 rounded-lg">
                            <div className="text-2xl font-bold">{count as number}</div>
                            <div className="text-sm text-gray-600">{status}</div>
                          </div>
                        ))
                      }
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
          {}
          <TabsContent value="products" className="space-y-6">
            {productLoading ? (
              <div className="text-center py-12">
                <Package className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
                <p className="text-gray-600">Loading product analytics...</p>
              </div>
            ) : (
              <>
                {}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <AnalyticsCard
                    title="Total Products"
                    value={productData?.totalProducts || 0}
                    icon={Package}
                    description="Products in catalog"
                  />
                  <AnalyticsCard
                    title="Low Stock Alert"
                    value={productData?.lowStockProducts || 0}
                    icon={Activity}
                    description="Products need restocking"
                    trend={productData?.lowStockProducts > 0 ? 'down' : 'neutral'}
                  />
                  <AnalyticsCard
                    title="Average Price"
                    value={formatCurrency(productData?.averagePrice || 0)}
                    icon={DollarSign}
                    description="Average product price"
                  />
                  <AnalyticsCard
                    title="Categories"
                    value={Object.keys(productData?.categoryDistribution || {}).length}
                    icon={Filter}
                    description="Product categories"
                  />
                </div>
                {}
                <Card>
                  <CardHeader>
                    <CardTitle>Top Selling Products</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {productData?.topSellingProducts?.slice(0, 10).map((product: any, index: number) => (
                        <div key={product.productId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                              {index + 1}
                            </div>
                            <div>
                              <p className="font-medium">{product.productName}</p>
                              <p className="text-sm text-gray-500">{product.sales} sales</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-medium">{formatCurrency(product.revenue)}</p>
                            <p className="text-sm text-gray-500">Revenue</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
                {}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle>Category Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {productData?.categoryDistribution && 
                          Object.entries(productData.categoryDistribution).map(([category, count]) => (
                            <div key={category} className="flex items-center justify-between">
                              <span className="text-sm">{category}</span>
                              <div className="flex items-center space-x-2">
                                <div className="w-24 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-blue-600 h-2 rounded-full" 
                                    style={{ 
                                      width: `${((count as number) / (productData?.totalProducts || 1)) * 100}%` 
                                    }}
                                  ></div>
                                </div>
                                <span className="text-sm font-medium">{count as number}</span>
                              </div>
                            </div>
                          ))
                        }
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader>
                      <CardTitle>Brand Distribution</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {productData?.brandDistribution && 
                          Object.entries(productData.brandDistribution).map(([brand, count]) => (
                            <div key={brand} className="flex items-center justify-between">
                              <span className="text-sm">{brand}</span>
                              <div className="flex items-center space-x-2">
                                <div className="w-24 bg-gray-200 rounded-full h-2">
                                  <div 
                                    className="bg-green-600 h-2 rounded-full" 
                                    style={{ 
                                      width: `${((count as number) / (productData?.totalProducts || 1)) * 100}%` 
                                    }}
                                  ></div>
                                </div>
                                <span className="text-sm font-medium">{count as number}</span>
                              </div>
                            </div>
                          ))
                        }
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>
          {}
          <TabsContent value="users" className="space-y-6">
            {userLoading ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-gray-400 mx-auto mb-4 animate-pulse" />
                <p className="text-gray-600">Loading user analytics...</p>
              </div>
            ) : (
              <>
                {}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <AnalyticsCard
                    title="Total Users"
                    value={userData?.totalUsers || 0}
                    icon={Users}
                    description="Registered users"
                  />
                  <AnalyticsCard
                    title="Active Users"
                    value={userData?.activeUsers || 0}
                    icon={Activity}
                    description="Active accounts"
                  />
                  <AnalyticsCard
                    title="Inactive Users"
                    value={userData?.inactiveUsers || 0}
                    icon={Eye}
                    description="Inactive accounts"
                  />
                  <AnalyticsCard
                    title="Activation Rate"
                    value={`${Math.round(userData?.registrationRate || 0)}%`}
                    icon={Target}
                    description="User activation rate"
                  />
                </div>
                {}
                <Card>
                  <CardHeader>
                    <CardTitle>Monthly User Registrations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
                      <div className="text-center">
                        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500">User registration chart</p>
                        <p className="text-sm text-gray-400">Chart implementation required</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                {}
                <Card>
                  <CardHeader>
                    <CardTitle>User Activity Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="text-lg font-medium mb-4">Account Status</h4>
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Active Users</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-green-600 h-2 rounded-full" 
                                  style={{ 
                                    width: `${userData?.totalUsers > 0 ? (userData.activeUsers / userData.totalUsers) * 100 : 0}%` 
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium">{userData?.activeUsers || 0}</span>
                            </div>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-sm">Inactive Users</span>
                            <div className="flex items-center space-x-2">
                              <div className="w-24 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-red-600 h-2 rounded-full" 
                                  style={{ 
                                    width: `${userData?.totalUsers > 0 ? (userData.inactiveUsers / userData.totalUsers) * 100 : 0}%` 
                                  }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium">{userData?.inactiveUsers || 0}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div>
                        <h4 className="text-lg font-medium mb-4">Registration Rate</h4>
                        <div className="text-center p-6 bg-blue-50 rounded-lg">
                          <div className="text-3xl font-bold text-blue-600">
                            {Math.round(userData?.registrationRate || 0)}%
                          </div>
                          <p className="text-sm text-blue-700 mt-1">
                            of registered users are active
                          </p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
};
export default AdminAnalytics;
