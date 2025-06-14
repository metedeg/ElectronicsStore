import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { wishlistService } from '../services/wishlistService';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useCart } from '../hooks/useCart';
const WishlistPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { addToCart, isAddingToCart } = useCart();
  const {
    data: wishlistItems,
    isLoading,
    error
  } = useQuery({
    queryKey: ['wishlist'],
    queryFn: wishlistService.getUserWishlist,
    enabled: isAuthenticated,
  });
  const removeFromWishlistMutation = useMutation({
    mutationFn: wishlistService.removeFromWishlist,
    onSuccess: (_, productId) => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist-check', productId] });
    },
    onError: (error: any) => {
      console.error('Remove from wishlist error:', error);
      alert('Failed to remove from wishlist. Please try again.');
    },
  });
  const clearWishlistMutation = useMutation({
    mutationFn: wishlistService.clearWishlist,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist-check'] });
    },
    onError: (error: any) => {
      console.error('Clear wishlist error:', error);
      alert('Failed to clear wishlist. Please try again.');
    },
  });
  const handleRemoveFromWishlist = (productId: number) => {
    if (window.confirm('Are you sure you want to remove this item from your wishlist?')) {
      removeFromWishlistMutation.mutate(productId);
    }
  };
  const handleClearWishlist = () => {
    if (window.confirm('Are you sure you want to clear your entire wishlist? This action cannot be undone.')) {
      clearWishlistMutation.mutate();
    }
  };
  const handleAddToCart = (productId: number, productName: string, productImageUrl: string | null, productPrice: number) => {
    addToCart({ 
      productId, 
      quantity: 1,
      productName,
      productImageUrl,
      productPrice
    });
  };
  if (authLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading...</div>
        </div>
      </div>
    );
  }
  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <Heart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please log in to view your wishlist</h2>
          <Button onClick={() => navigate('/login')}>
            Go to Login
          </Button>
        </div>
      </div>
    );
  }
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading wishlist...</div>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg text-red-600">Failed to load wishlist</div>
        </div>
      </div>
    );
  }
  if (!wishlistItems || wishlistItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>
        <div className="text-center py-12">
          <Heart className="mx-auto h-24 w-24 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
          <p className="text-gray-600 mb-6">Start adding products to your wishlist</p>
          <Button onClick={() => navigate('/products')}>
            Browse Products
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">My Wishlist</h1>
        <Button
          variant="outline"
          onClick={handleClearWishlist}
          disabled={clearWishlistMutation.isPending}
        >
          {clearWishlistMutation.isPending ? 'Clearing...' : 'Clear Wishlist'}
        </Button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {wishlistItems.map((item) => (
          <Card key={item.wishlistId} className="overflow-hidden">
            <div className="relative aspect-square bg-gray-50">
              <img
                src={item.imageUrl || '/placeholder-product.jpg'}
                alt={item.productName}
                className="w-full h-full object-contain cursor-pointer"
                onClick={() => navigate(`/products/${item.productId}`)}
              />
              <Button
                variant="ghost"
                size="sm"
                className="absolute top-2 right-2 text-red-500 hover:text-red-600 bg-white/80 hover:bg-white"
                onClick={() => handleRemoveFromWishlist(item.productId)}
                disabled={removeFromWishlistMutation.isPending}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
            <CardContent className="p-4">
              <h3 className="font-semibold text-lg mb-2 cursor-pointer hover:text-blue-600"
                  onClick={() => navigate(`/products/${item.productId}`)}>
                {item.productName}
              </h3>
              <p className="text-sm text-gray-600 mb-2">{item.categoryName}</p>
              <p className="text-xl font-bold text-blue-600 mb-4">${item.price.toFixed(2)}</p>
              <div className="flex gap-2">
                <Button
                  onClick={() => handleAddToCart(item.productId, item.productName, item.imageUrl, item.price)}
                  disabled={isAddingToCart}
                  className="flex-1"
                >
                  <ShoppingCart className="h-4 w-4 mr-2" />
                  Add to Cart
                </Button>
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Added {new Date(item.addedAt).toLocaleDateString()}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
export default WishlistPage;
