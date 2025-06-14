import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ProductResponse } from '../types';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { wishlistService } from '../services/wishlistService';
import { ShoppingCart, Heart } from 'lucide-react';
import ProductImage from './ProductImage';
interface ProductCardProps {
  product: ProductResponse;
  onProductClick?: (productId: number) => void;
}
const ProductCard: React.FC<ProductCardProps> = ({ product, onProductClick }) => {
  const { addToCart, isAddingToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const { data: isInWishlist = false } = useQuery({
    queryKey: ['wishlist-check', product.id],
    queryFn: () => wishlistService.isProductInWishlist(product.id),
    enabled: isAuthenticated,
  });
  const addToWishlistMutation = useMutation({
    mutationFn: () => wishlistService.addToWishlist(product.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist-check', product.id] });
    },
  });
  const removeFromWishlistMutation = useMutation({
    mutationFn: () => wishlistService.removeFromWishlist(product.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['wishlist'] });
      queryClient.invalidateQueries({ queryKey: ['wishlist-check', product.id] });
    },
  });
  const handleAddToCart = (e: React.MouseEvent) => {
    e.stopPropagation();
    const effectivePrice = product.hasDiscount ? product.discountedPrice : product.price;
    addToCart({ 
      productId: product.id, 
      quantity: 1,
      productName: product.name,
      productImageUrl: product.imageUrl,
      productPrice: effectivePrice
    });
  };
  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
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
  const handleCardClick = () => {
    if (onProductClick) {
      onProductClick(product.id);
    }
  };
  return (
    <Card 
      className="group cursor-pointer overflow-hidden rounded-xl shadow-md hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
      onClick={handleCardClick}
    >
      <div className="relative bg-gray-50 border border-gray-100">
        <ProductImage
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-48 object-contain bg-white group-hover:scale-105 transition-transform duration-300"
        />
        <div className="absolute top-2 right-2">
          <Button
            variant="outline"
            size="sm"
            className={`h-10 w-10 p-0 bg-white/80 hover:bg-white ${
              isInWishlist ? 'text-red-500 bg-red-50' : ''
            }`}
            onClick={handleWishlistToggle}
            disabled={addToWishlistMutation.isPending || removeFromWishlistMutation.isPending}
          >
            <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
          </Button>
        </div>
        {product.stock <= 5 && product.stock > 0 && (
          <Badge variant="destructive" className="absolute top-2 left-2">
            Low Stock
          </Badge>
        )}
        {product.stock === 0 && (
          <Badge variant="outline" className="absolute top-2 left-2 bg-gray-500 text-white">
            Out of Stock
          </Badge>
        )}
        {product.hasDiscount && (
          <Badge variant="destructive" className="absolute bottom-2 left-2 bg-red-500 text-white">
            -{product.discountPercentage.toFixed(0)}% OFF
          </Badge>
        )}
      </div>
      <CardContent className="p-4">
        <div className="space-y-2">
          <h3 className="text-lg font-semibold line-clamp-2 group-hover:text-blue-600 transition-colors">
            {product.name}
          </h3>
          <div className="flex items-center justify-between">
            <Badge variant="secondary" className="text-xs">
              {product.categoryName}
            </Badge>
            <span className="text-sm text-gray-500">{product.brandName}</span>
          </div>
          <p className="text-sm text-gray-600 line-clamp-2">
            {product.description}
          </p>
          <div className="flex items-center justify-between pt-2">
            <div className="flex flex-col flex-1">
              {product.hasDiscount ? (
                <div className="flex flex-col space-y-1">
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-xl font-bold text-green-600">
                      ${product.discountedPrice.toFixed(2)}
                    </span>
                    <span className="text-sm text-gray-500 line-through">
                      ${product.price.toFixed(2)}
                    </span>
                  </div>
                  <span className="text-xs text-green-600 font-medium">
                    Save ${(product.price - product.discountedPrice).toFixed(2)}
                  </span>
                </div>
              ) : (
                <span className="text-xl font-bold text-blue-600">
                  ${product.price.toFixed(2)}
                </span>
              )}
              <span className="text-xs text-gray-500 mt-1">
                {product.stock} in stock
              </span>
            </div>
            <Button
              onClick={handleAddToCart}
              disabled={product.stock === 0 || isAddingToCart}
              className="flex items-center gap-2"
              size="sm"
            >
              <ShoppingCart className="h-4 w-4" />
              {isAddingToCart ? 'Adding...' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};
export default ProductCard;
