import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { cartService } from '../services/cartService';
import { CartRequest } from '../types';
import { useAuth } from '../contexts/AuthContext';
interface AddToCartRequest extends CartRequest {
  productName?: string;
  productImageUrl?: string | null;
  productPrice?: number;
  currentStock?: number;
}
export const useCart = () => {
  const queryClient = useQueryClient();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const {
    data: cart,
    isLoading,
    error
  } = useQuery({
    queryKey: ['cart', isAuthenticated],
    queryFn: () => cartService.getCart(isAuthenticated),
    enabled: !authLoading, // Don't run query until auth state is determined
    staleTime: 1000 * 60 * 5, // 5 minutes
    retry: (failureCount, error: any) => {
      if (error?.message?.includes('Authentication')) {
        return false;
      }
      if (!isAuthenticated && error?.message?.includes('Network error')) {
        return false;
      }
      if (isAuthenticated && failureCount < 2) {
        return true;
      }
      return false;
    },
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 10000), // Shorter backoff
  });
  const addToCartMutation = useMutation({
    mutationFn: (request: AddToCartRequest) => 
      cartService.addToCart(
        { productId: request.productId, quantity: request.quantity },
        isAuthenticated,
        request.productName,
        request.productImageUrl,
        request.productPrice,
        request.currentStock
      ),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', isAuthenticated] });
      queryClient.invalidateQueries({ queryKey: ['products'] }); // Update product stock
    },
    onError: (error: any) => {
      console.error('Add to cart error:', error);
    },
  });
  const updateCartItemMutation = useMutation({
    mutationFn: (request: CartRequest) => cartService.updateCartItem(request, isAuthenticated),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', isAuthenticated] });
      queryClient.invalidateQueries({ queryKey: ['products'] }); // Update product stock
    },
  });
  const removeFromCartMutation = useMutation({
    mutationFn: (productId: number) => cartService.removeFromCart(productId, isAuthenticated),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', isAuthenticated] });
      queryClient.invalidateQueries({ queryKey: ['products'] }); // Update product stock
    },
  });
  const clearCartMutation = useMutation({
    mutationFn: () => cartService.clearCart(isAuthenticated),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', isAuthenticated] });
      queryClient.invalidateQueries({ queryKey: ['products'] }); // Update product stock
    },
  });
  const mergeGuestCartMutation = useMutation({
    mutationFn: cartService.mergeGuestCart,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cart', true] });
      queryClient.invalidateQueries({ queryKey: ['products'] }); // Update product stock
    },
  });
  return {
    cart,
    isLoading,
    error,
    addToCart: addToCartMutation.mutate,
    updateCartItem: updateCartItemMutation.mutate,
    removeFromCart: removeFromCartMutation.mutate,
    clearCart: clearCartMutation.mutate,
    mergeGuestCart: mergeGuestCartMutation.mutate,
    isAddingToCart: addToCartMutation.isPending,
    isUpdatingCart: updateCartItemMutation.isPending,
    isRemovingFromCart: removeFromCartMutation.isPending,
    isClearingCart: clearCartMutation.isPending,
    isMergingCart: mergeGuestCartMutation.isPending,
  };
};
