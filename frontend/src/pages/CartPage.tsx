import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../hooks/useCart';
import CartItem from '../components/CartItem';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { ShoppingBag, ArrowLeft } from 'lucide-react';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const { cart, isLoading, clearCart, isClearingCart } = useCart();
  const handleCheckout = () => {
    navigate('/checkout');
  };
  const handleContinueShopping = () => {
    navigate('/products');
  };
  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      clearCart();
    }
  };
  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-lg">Loading cart...</div>
        </div>
      </div>
    );
  }
  if (!cart?.data || cart.data.cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <ShoppingBag className="mx-auto h-24 w-24 text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Start shopping to add items to your cart</p>
          <Button onClick={handleContinueShopping}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }
  const cartData = cart.data;
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Shopping Cart</h1>
        <Button variant="outline" onClick={handleContinueShopping}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Continue Shopping
        </Button>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {}
        <div className="lg:col-span-2">
          <div className="space-y-4">
            {cartData.cartItems.map((item) => (
              <CartItem key={item.id} item={item} />
            ))}
          </div>
          {}
          <div className="mt-6">
            <Button
              variant="outline"
              onClick={handleClearCart}
              disabled={isClearingCart}
              className="text-red-600 hover:text-red-700 hover:bg-red-50"
            >
              {isClearingCart ? 'Clearing...' : 'Clear Cart'}
            </Button>
          </div>
        </div>
        {}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between">
                <span>Items ({cartData.totalItems})</span>
                <span>${cartData.totalAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span>Free</span>
              </div>
              <div className="border-t pt-4">
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span>${cartData.totalAmount.toFixed(2)}</span>
                </div>
              </div>
              <Button 
                onClick={handleCheckout} 
                className="w-full"
                size="lg"
              >
                Proceed to Checkout
              </Button>
              <p className="text-sm text-gray-600 text-center">
                Free shipping on all orders
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CartPage;
