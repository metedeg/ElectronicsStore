import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { productService } from '../services/productService';
import { wishlistService } from '../services/wishlistService';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { ArrowLeft, ShoppingCart, Heart, Minus, Plus, Star, Truck, Shield, RotateCcw, Headphones } from 'lucide-react';
import ProductImage from '../components/ProductImage';
import ProductReviews from '../components/ProductReviews';
import { ProductImageResponse } from '../types';
import reviewService from '../services/reviewService';
const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart, isAddingToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const {
    data: product,
    isLoading,
    error
  } = useQuery({
    queryKey: ['product', id],
    queryFn: () => productService.getProductById(Number(id)),
    enabled: !!id,
  });
  const { data: productImages = [] } = useQuery<ProductImageResponse[]>({
    queryKey: ['product-images', id],
    queryFn: () => productService.getProductImages(Number(id)),
    enabled: !!id,
  });
  const { data: averageRating = 0 } = useQuery({
    queryKey: ['averageRating', id],
    queryFn: () => reviewService.getAverageRating(Number(id)),
    enabled: !!id,
  });
  const { data: reviewCount = 0 } = useQuery({
    queryKey: ['reviewCount', id],
    queryFn: () => reviewService.getReviewCount(Number(id)),
    enabled: !!id,
  });
  const { data: isInWishlist = false } = useQuery({
    queryKey: ['wishlist-check', Number(id)],
    queryFn: () => wishlistService.isProductInWishlist(Number(id)),
    enabled: isAuthenticated && !!id,
  });
  const addToWishlistMutation = useMutation({
    mutationFn: () => wishlistService.addToWishlist(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist-check', Number(id)] });
    },
  });
  const removeFromWishlistMutation = useMutation({
    mutationFn: () => wishlistService.removeFromWishlist(Number(id)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist-check', Number(id)] });
    },
  });
  const handleAddToCart = () => {
    if (product?.data) {
      if (quantity > product.data.stock) {
        alert(`Only ${product.data.stock} items available in stock`);
        return;
      }
      addToCart({ 
        productId: product.data.id, 
        quantity,
        productName: product.data.name,
        productImageUrl: product.data.imageUrl,
        productPrice: product.data.price,
        currentStock: product.data.stock
      });
    }
  };
  const handleWishlistToggle = () => {
    if (!isAuthenticated) {
      alert('Please login to add items to wishlist');
      return;
    }
    if (isInWishlist) {
      removeFromWishlistMutation.mutate();
    } else {
      addToWishlistMutation.mutate();
    }
  };
  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity >= 1 && newQuantity <= (product?.data?.stock || 0)) {
      setQuantity(newQuantity);
    }
  };
  const handleGoBack = () => {
    navigate(-1);
  };
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading product...</div>
        </div>
      </div>
    );
  }
  if (error || !product?.data) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="text-lg text-red-600 mb-4">Product not found</div>
            <Button onClick={handleGoBack}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Go Back
            </Button>
          </div>
        </div>
      </div>
    );
  }
  const productData = product.data;
  const allImages = productImages.length > 0 
    ? productImages.sort((a, b) => {
        if (a.isPrimary && !b.isPrimary) return -1;
        if (!a.isPrimary && b.isPrimary) return 1;
        return a.displayOrder - b.displayOrder;
      })
    : (productData.imageUrl ? [{ 
        id: 0, 
        imageUrl: productData.imageUrl, 
        imageName: productData.name,
        isPrimary: true,
        displayOrder: 0 
      }] : []);
  const selectedImage = allImages[selectedImageIndex] || null;
  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      {}
      <Button variant="outline" onClick={handleGoBack} className="mb-6">
        <ArrowLeft className="h-4 w-4 mr-2" />
        Back to Products
      </Button>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {}
        <div className="space-y-4">
          {}
          <div className="aspect-square overflow-hidden rounded-lg bg-gray-50 border border-gray-100">
            <ProductImage
              src={selectedImage?.imageUrl || null}
              alt={productData.name}
              className="w-full h-full object-contain bg-white"
            />
          </div>
          {}
          {allImages.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {allImages.map((image, index) => (
                <button
                  key={image.id || index}
                  onClick={() => setSelectedImageIndex(index)}
                  className={`aspect-square overflow-hidden rounded-lg border-2 transition-all ${
                    selectedImageIndex === index 
                      ? 'border-blue-500 ring-2 ring-blue-200' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <ProductImage
                    src={image.imageUrl}
                    alt={`${productData.name} - Image ${index + 1}`}
                    className="w-full h-full object-contain bg-white"
                  />
                </button>
              ))}
            </div>
          )}
          {}
          {allImages.length > 1 && (
            <div className="text-center text-sm text-gray-500">
              {selectedImageIndex + 1} of {allImages.length} images
            </div>
          )}
        </div>
        {}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Badge variant="secondary">{productData.categoryName}</Badge>
              <span className="text-sm text-gray-500">{productData.brandName}</span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {productData.name}
            </h1>
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-4 w-4 ${
                      i < Math.floor(averageRating) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <span className="text-sm text-gray-600">
                ({averageRating.toFixed(1)}) • {reviewCount} review{reviewCount !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
          <div className="space-y-4">
            <div className="flex flex-col space-y-2">
              {}
              {productData.hasDiscount ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl font-bold text-green-600">
                      ${productData.discountedPrice?.toFixed(2)}
                    </span>
                    <span className="text-xl text-gray-500 line-through">
                      ${productData.price.toFixed(2)}
                    </span>
                    <Badge variant="destructive" className="ml-2">
                      -{productData.discountPercentage?.toFixed(0)}% OFF
                    </Badge>
                  </div>
                  <div className="text-sm text-green-600 font-medium">
                    You save ${(productData.price - (productData.discountedPrice || 0)).toFixed(2)}
                  </div>
                </div>
              ) : (
                <div className="text-3xl font-bold text-blue-600">
                  ${productData.price.toFixed(2)}
                </div>
              )}
            </div>
            <p className="text-gray-600 leading-relaxed text-lg">
              {productData.description}
            </p>
            {}
            <div className="flex items-center gap-2">
              {productData.stock > 0 ? (
                <>
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    In Stock
                  </Badge>
                  <span className="text-sm text-gray-600">
                    {productData.stock} available
                  </span>
                </>
              ) : (
                <Badge variant="destructive">Out of Stock</Badge>
              )}
            </div>
            {}
            {productData.stock > 0 && (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                      className="h-8 w-8 p-0"
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <Input
                      type="number"
                      value={quantity}
                      onChange={(e) => {
                        const value = parseInt(e.target.value);
                        if (!isNaN(value)) {
                          handleQuantityChange(value);
                        }
                      }}
                      className="w-20 text-center"
                      min="1"
                      max={productData.stock}
                    />
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= productData.stock}
                      className="h-8 w-8 p-0"
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {}
                <div className="flex space-x-4">
                  <Button
                    onClick={handleAddToCart}
                    disabled={isAddingToCart}
                    className="flex-1"
                    size="lg"
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" />
                    {isAddingToCart ? 'Adding...' : 'Add to Cart'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className={`px-4 ${isInWishlist ? 'text-red-500 bg-red-50' : ''}`}
                    onClick={handleWishlistToggle}
                    disabled={addToWishlistMutation.isPending || removeFromWishlistMutation.isPending}
                  >
                    <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
                  </Button>
                </div>
              </div>
            )}
            {}
            <Card>
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-4 flex items-center">
                  <Shield className="h-5 w-5 mr-2 text-blue-600" />
                  Product Benefits
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center space-x-3">
                    <Truck className="h-5 w-5 text-green-600" />
                    <span className="text-sm text-gray-700">Free shipping on orders over $50</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <RotateCcw className="h-5 w-5 text-blue-600" />
                    <span className="text-sm text-gray-700">30-day return policy</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Shield className="h-5 w-5 text-purple-600" />
                    <span className="text-sm text-gray-700">1-year manufacturer warranty</span>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Headphones className="h-5 w-5 text-orange-600" />
                    <span className="text-sm text-gray-700">24/7 customer support</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
      {}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-xl">Product Specifications</CardTitle>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">General</h4>
                  <dl className="space-y-2">
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600">Brand</dt>
                      <dd className="text-sm font-medium text-gray-900">{productData.brandName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600">Category</dt>
                      <dd className="text-sm font-medium text-gray-900">{productData.categoryName}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600">Model</dt>
                      <dd className="text-sm font-medium text-gray-900">{productData.name}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-sm text-gray-600">Availability</dt>
                      <dd className="text-sm font-medium text-gray-900">
                        {productData.stock > 0 ? `${productData.stock} in stock` : 'Out of stock'}
                      </dd>
                    </div>
                  </dl>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Features</h4>
                  <ul className="space-y-2 text-sm text-gray-600">
                    <li>• High-quality construction</li>
                    <li>• Premium materials</li>
                    <li>• Advanced technology</li>
                    <li>• User-friendly design</li>
                    <li>• Energy efficient</li>
                    <li>• Durable and long-lasting</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        {}
        <div>
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              >
                Back to Top
              </Button>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => {
                  navigator.share?.({
                    title: productData.name,
                    text: productData.description,
                    url: window.location.href,
                  }).catch(() => {
                    navigator.clipboard.writeText(window.location.href);
                    alert('Product link copied to clipboard!');
                  });
                }}
              >
                Share Product
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
      {}
      <ProductReviews productId={Number(id)} />
    </div>
  );
};
export default ProductDetailPage;
