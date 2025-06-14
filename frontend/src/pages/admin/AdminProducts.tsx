import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Package, 
  AlertCircle,
  RefreshCw,
  Images,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Star,
  Eye,
  Tag,
  Layers
} from 'lucide-react';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Badge } from '../../ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../ui/dialog';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { toast } from 'sonner';
import AdminLayout from '../../components/AdminLayout';
import AdminErrorFallback from '../../components/AdminErrorFallback';
import ProductImageGallery from '../../components/ProductImageGallery';
import ProductImage from '../../components/ProductImage';
import { adminService } from '../../services/adminService';
interface ProductResponse {
  id: number;
  name: string;
  description: string;
  price: number;
  discountedPrice: number;
  hasDiscount: boolean;
  discountPercentage: number;
  stock: number;
  imageUrl: string;
  categoryName: string;
  brandName: string;
}
interface CategoryResponse {
  id: number;
  name: string;
  description: string;
}
interface BrandResponse {
  id: number;
  name: string;
  description: string;
}
interface ProductFormData {
  name: string;
  description: string;
  price: string;
  stock: string;
  categoryId: string;
  brandId: string;
}
const AdminProducts: React.FC = () => {
  const [currentPage, setCurrentPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductResponse | null>(null);
  const [imageManagementProduct, setImageManagementProduct] = useState<ProductResponse | null>(null);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    price: '',
    stock: '',
    categoryId: '',
    brandId: '',
  });
  const queryClient = useQueryClient();
  const { data: productsData, isLoading, error } = useQuery<{
    content: ProductResponse[];
    totalElements: number;
    totalPages: number;
    currentPage: number;
  }>({
    queryKey: ['admin-products', currentPage, searchTerm || ''],
    queryFn: () => adminService.getAllProductsAdmin(currentPage, 10, searchTerm || ''),
    placeholderData: (previousData) => previousData,
    staleTime: 0, // Always refetch to ensure fresh data
  });
  const { data: categories = [] } = useQuery<CategoryResponse[]>({
    queryKey: ['admin-categories'],
    queryFn: () => adminService.getAllCategoriesAdmin(),
  });
  const { data: brands = [] } = useQuery<BrandResponse[]>({
    queryKey: ['admin-brands'],
    queryFn: () => adminService.getAllBrandsAdmin(),
  });
  React.useEffect(() => {
    const timeoutId = setTimeout(() => {
      setCurrentPage(0);
    }, 300); // 300ms debounce
    return () => clearTimeout(timeoutId);
  }, [searchTerm]);
  const createProductMutation = useMutation({
    mutationFn: adminService.createProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product created successfully');
      setIsCreateModalOpen(false);
      resetForm();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to create product';
      toast.error(errorMessage);
      console.error('Create product error:', error);
    },
  });
  const updateProductMutation = useMutation({
    mutationFn: ({ productId, data }: { productId: number; data: any }) =>
      adminService.updateProduct(productId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product updated successfully');
      setIsEditModalOpen(false);
      setEditingProduct(null);
      resetForm();
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to update product';
      toast.error(errorMessage);
      console.error('Update product error:', error);
    },
  });
  const deleteProductMutation = useMutation({
    mutationFn: adminService.deleteProduct,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-products'] });
      toast.success('Product deleted successfully');
    },
    onError: (error: any) => {
      const errorMessage = error.response?.data?.message || 
                           error.message || 
                           'Failed to delete product';
      toast.error(errorMessage);
      console.error('Delete product error:', error);
    },
  });
  const resetForm = () => {
    setFormData({
      name: '',
      description: '',
      price: '',
      stock: '',
      categoryId: '',
      brandId: '',
    });
  };
  const handleCreateProduct = () => {
    setIsCreateModalOpen(true);
    resetForm();
  };
  const handleEditProduct = (product: ProductResponse) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: product.price.toString(),
      stock: product.stock.toString(),
      categoryId: categories.find(c => c.name === product.categoryName)?.id.toString() || '',
      brandId: brands.find(b => b.name === product.brandName)?.id.toString() || '',
    });
    setIsEditModalOpen(true);
  };
  const handleManageImages = (product: ProductResponse) => {
    setImageManagementProduct(product);
    setIsImageModalOpen(true);
  };
  const handleDeleteProduct = (product: ProductResponse) => {
    if (window.confirm(`Are you sure you want to delete "${product.name}"? This action cannot be undone.`)) {
      deleteProductMutation.mutate(product.id);
    }
  };
  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      toast.error('Product name is required');
      return false;
    }
    if (!formData.description.trim()) {
      toast.error('Product description is required');
      return false;
    }
    if (!formData.price.trim()) {
      toast.error('Price is required');
      return false;
    }
    const price = parseFloat(formData.price);
    if (isNaN(price) || price < 0) {
      toast.error('Price must be a valid positive number');
      return false;
    }
    if (!formData.stock.trim()) {
      toast.error('Stock quantity is required');
      return false;
    }
    const stock = parseInt(formData.stock);
    if (isNaN(stock) || stock < 0) {
      toast.error('Stock must be a valid non-negative number');
      return false;
    }
    if (!formData.categoryId) {
      toast.error('Category is required');
      return false;
    }
    if (!formData.brandId) {
      toast.error('Brand is required');
      return false;
    }
    return true;
  };
  const handleSubmitCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      imageUrl: null, // Will be managed through image gallery
      categoryId: parseInt(formData.categoryId),
      brandId: parseInt(formData.brandId),
    };
    createProductMutation.mutate(payload);
  };
  const handleSubmitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct || !validateForm()) return;
    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: parseFloat(formData.price),
      stock: parseInt(formData.stock),
      imageUrl: editingProduct.imageUrl, // Keep existing imageUrl for backward compatibility
      categoryId: parseInt(formData.categoryId),
      brandId: parseInt(formData.brandId),
    };
    updateProductMutation.mutate({
      productId: editingProduct.id,
      data: payload,
    });
  };
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(0);
  };
  const getProducts = () => {
    if (!productsData) return [];
    if (Array.isArray(productsData)) {
      return productsData;
    }
    if (productsData.content) {
      return productsData.content;
    }
    return [];
  };
  const getTotalProducts = () => {
    if (!productsData) return 0;
    if (Array.isArray(productsData)) {
      return productsData.length;
    }
    return productsData.totalElements || getProducts().length;
  };
  const products = getProducts();
  const totalProducts = getTotalProducts();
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
    console.error('Products error details:', error);
    return (
      <AdminLayout>
        <AdminErrorFallback 
          title="Failed to load products"
          message={error?.message || 'The products endpoint is currently experiencing issues.'}
          onRetry={() => queryClient.invalidateQueries({ queryKey: ['admin-products'] })}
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
            <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
            <p className="text-gray-600">Manage your product catalog</p>
          </div>
          <div className="flex space-x-2">
            <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['admin-products'] })}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Button>
            <Button onClick={handleCreateProduct}>
              <Plus className="mr-2 h-4 w-4" />
              Add Product
            </Button>
          </div>
        </div>
        {}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-700">Total Products</CardTitle>
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Package className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-900">{totalProducts}</div>
              <p className="text-xs text-blue-600 mt-1">
                {totalProducts === 1 ? 'product' : 'products'} in catalog
              </p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-green-700">In Stock</CardTitle>
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                <TrendingUp className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-900">
                {products.filter((product: ProductResponse) => product.stock > 0).length}
              </div>
              <p className="text-xs text-green-600 mt-1">available products</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-red-700">Out of Stock</CardTitle>
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center">
                <AlertCircle className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-900">
                {products.filter((product: ProductResponse) => product.stock === 0).length}
              </div>
              <p className="text-xs text-red-600 mt-1">need restocking</p>
            </CardContent>
          </Card>
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-purple-700">On Sale</CardTitle>
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <Star className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-purple-900">
                {products.filter((product: ProductResponse) => product.hasDiscount).length}
              </div>
              <p className="text-xs text-purple-600 mt-1">discounted items</p>
            </CardContent>
          </Card>
        </div>
        {}
        <Card className="shadow-md border-0 bg-white">
          <CardContent className="pt-6">
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Search products by name, description, category, or brand..."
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
              <ShoppingBag className="h-6 w-6 mr-2 text-blue-600" />
              Products
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Manage your product catalog and inventory
            </p>
          </CardHeader>
          <CardContent>
            {products.length === 0 ? (
              <div className="text-center py-16">
                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Package className="h-12 w-12 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">No products found</h3>
                <p className="text-gray-600 max-w-md mx-auto">
                  {searchTerm 
                    ? `No products match your search for "${searchTerm}". Try adjusting your search terms.` 
                    : 'No products in your catalog yet. Create your first product to get started.'}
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
                    onClick={handleCreateProduct}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create Product
                  </Button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left py-3 px-4">Product</th>
                      <th className="text-left py-3 px-4">Category</th>
                      <th className="text-left py-3 px-4">Brand</th>
                      <th className="text-left py-3 px-4">Price</th>
                      <th className="text-left py-3 px-4">Stock</th>
                      <th className="text-left py-3 px-4">Status</th>
                      <th className="text-left py-3 px-4">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product: ProductResponse) => (
                      <tr key={product.id} className="border-b hover:bg-gradient-to-r hover:from-gray-50 hover:to-white transition-all duration-200">
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-4">
                            <div className="w-16 h-16 bg-white rounded-lg border-2 border-gray-200 flex items-center justify-center overflow-hidden">
                              <ProductImage
                                src={product.imageUrl}
                                alt={product.name}
                                className="w-full h-full object-contain"
                              />
                            </div>
                            <div className="flex-1">
                              <p className="font-semibold text-gray-900">{product.name}</p>
                              <p className="text-sm text-gray-500 truncate max-w-xs mt-1">{product.description}</p>
                              {product.hasDiscount && (
                                <Badge variant="secondary" className="mt-1 text-xs bg-orange-100 text-orange-800">
                                  <Star className="h-3 w-3 mr-1" />
                                  {product.discountPercentage}% OFF
                                </Badge>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Layers className="h-4 w-4 text-gray-400" />
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {product.categoryName}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Tag className="h-4 w-4 text-gray-400" />
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                              {product.brandName}
                            </Badge>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <DollarSign className="h-4 w-4 text-gray-400" />
                            <div>
                              {product.hasDiscount ? (
                                <div>
                                  <span className="text-lg font-bold text-green-600">${product.discountedPrice}</span>
                                  <span className="text-sm text-gray-500 line-through ml-2">${product.price}</span>
                                </div>
                              ) : (
                                <span className="text-lg font-bold text-gray-900">${product.price}</span>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge 
                            variant={product.stock > 10 ? 'default' : product.stock > 0 ? 'secondary' : 'destructive'}
                            className={
                              product.stock > 10 
                                ? 'bg-green-100 text-green-800 border-green-200' 
                                : product.stock > 0 
                                  ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                                  : 'bg-red-100 text-red-800 border-red-200'
                            }
                          >
                            {product.stock} units
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <Badge 
                            variant={product.stock > 0 ? 'default' : 'secondary'}
                            className={product.stock > 0 
                              ? 'bg-green-100 text-green-800 border-green-200' 
                              : 'bg-gray-100 text-gray-800 border-gray-200'
                            }
                          >
                            {product.stock > 0 ? (
                              <>
                                <Eye className="h-3 w-3 mr-1" />
                                Available
                              </>
                            ) : (
                              <>
                                <AlertCircle className="h-3 w-3 mr-1" />
                                Out of Stock
                              </>
                            )}
                          </Badge>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex items-center space-x-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleManageImages(product)}
                              className="text-purple-600 hover:text-purple-700 hover:bg-purple-50 border-purple-200"
                              title="Manage Images"
                            >
                              <Images className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEditProduct(product)}
                              className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleDeleteProduct(product)}
                              disabled={deleteProductMutation.isPending}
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
            {}
            {productsData && (productsData.totalPages > 1 || Array.isArray(productsData)) && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-gray-600">
                  Showing {currentPage * 10 + 1} to {Math.min((currentPage + 1) * 10, totalProducts)} of {totalProducts} products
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
                    disabled={currentPage >= (productsData.totalPages - 1 || 0)}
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
      <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Create New Product</DialogTitle>
            <DialogDescription>
              Add a new product to your catalog. You can manage images after creating the product.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitCreate} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create-name">Product Name</Label>
                <Input
                  id="create-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="create-price">Price ($)</Label>
                <Input
                  id="create-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="create-description">Description</Label>
              <Textarea
                id="create-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="create-stock">Stock Quantity</Label>
                <Input
                  id="create-stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="create-category">Category</Label>
                <select
                  id="create-category"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id.toString()}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="create-brand">Brand</Label>
              <select
                id="create-brand"
                value={formData.brandId}
                onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Select brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id.toString()}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <p className="text-sm text-blue-800">
                💡 <strong>Tip:</strong> After creating the product, use the <Images className="inline h-4 w-4 mx-1" /> button to manage product images with our advanced gallery system.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsCreateModalOpen(false);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={createProductMutation.isPending}>
                {createProductMutation.isPending ? 'Creating...' : 'Create Product'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Product</DialogTitle>
            <DialogDescription>
              Update the product information. Use the image manager for advanced image management.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmitEdit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-name">Product Name</Label>
                <Input
                  id="edit-name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-price">Price ($)</Label>
                <Input
                  id="edit-price"
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.price}
                  onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                required
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="edit-stock">Stock Quantity</Label>
                <Input
                  id="edit-stock"
                  type="number"
                  min="0"
                  value={formData.stock}
                  onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                  required
                />
              </div>
              <div>
                <Label htmlFor="edit-category">Category</Label>
                <select
                  id="edit-category"
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  required
                >
                  <option value="">Select category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id.toString()}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label htmlFor="edit-brand">Brand</Label>
              <select
                id="edit-brand"
                value={formData.brandId}
                onChange={(e) => setFormData({ ...formData, brandId: e.target.value })}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                required
              >
                <option value="">Select brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id.toString()}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="bg-green-50 p-3 rounded-lg">
              <p className="text-sm text-green-800">
                📸 <strong>Images:</strong> Use the <Images className="inline h-4 w-4 mx-1" /> button in the products table to manage this product's images.
              </p>
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setIsEditModalOpen(false);
                  setEditingProduct(null);
                  resetForm();
                }}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={updateProductMutation.isPending}>
                {updateProductMutation.isPending ? 'Updating...' : 'Update Product'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      {}
      <Dialog open={isImageModalOpen} onOpenChange={setIsImageModalOpen}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Product Images</DialogTitle>
            <DialogDescription>
              Upload, organize, and manage images for {imageManagementProduct?.name}
            </DialogDescription>
          </DialogHeader>
          {imageManagementProduct && (
            <ProductImageGallery
              productId={imageManagementProduct.id}
              productName={imageManagementProduct.name}
              onPrimaryImageChange={(imageUrl) => {
                queryClient.invalidateQueries({ queryKey: ['admin-products'] });
              }}
            />
          )}
          <div className="flex justify-end mt-6">
            <Button
              onClick={() => {
                setIsImageModalOpen(false);
                setImageManagementProduct(null);
              }}
            >
              Done
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
};
export default AdminProducts;
