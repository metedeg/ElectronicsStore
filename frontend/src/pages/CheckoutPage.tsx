import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useCart } from '../hooks/useCart';
import { useAuth } from '../hooks/useAuth';
import { addressService } from '../services/addressService';
import { orderService } from '../services/orderService';
import { couponService } from '../services/couponService';
import { Button } from '../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { ArrowLeft, CreditCard, MapPin, Plus, Check, X } from 'lucide-react';
const CheckoutPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { cart, isLoading: cartLoading } = useCart();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null);
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [useDirectShipping, setUseDirectShipping] = useState(false);
  const [couponCode, setCouponCode] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<any>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState<'CREDIT_CARD' | 'PAYPAL' | 'CASH_ON_DELIVERY'>('CREDIT_CARD');
  const [directShippingAddress, setDirectShippingAddress] = useState({
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    district: '',
    postalCode: '',
    detailedAddress: '',
    neighborhood: '',
    street: '',
  });
  const [newAddress, setNewAddress] = useState({
    title: '',
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    district: '',
    postalCode: '',
    detailedAddress: '',
    neighborhood: '',
    street: '',
  });
  const { data: addresses, isLoading: addressesLoading } = useQuery({
    queryKey: ['addresses'],
    queryFn: addressService.getUserAddresses,
    enabled: isAuthenticated,
  });
  const createOrderMutation = useMutation({
    mutationFn: orderService.createOrder,
    onSuccess: (order) => {
      navigate(`/orders`, { 
        state: { message: 'Order placed successfully!' }
      });
      queryClient.invalidateQueries({ queryKey: ['cart'] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      queryClient.invalidateQueries({ queryKey: ['products'] });
    },
    onError: (error: any) => {
      console.error('Order placement error:', error);
      alert('Failed to place order. Please try again.');
    }
  });
  const createAddressMutation = useMutation({
    mutationFn: addressService.createAddress,
    onSuccess: (address) => {
      setSelectedAddressId(address.id);
      setShowAddressForm(false);
      resetAddressForm();
    },
  });
  const validateCouponMutation = useMutation({
    mutationFn: ({ code, amount }: { code: string; amount: number }) => 
      couponService.validateCoupon(code, amount),
    onSuccess: (coupon) => {
      setAppliedCoupon(coupon);
      calculateDiscount(coupon, cartData?.totalAmount || 0);
      alert('Coupon applied successfully!');
    },
    onError: (error: any) => {
      console.error('Coupon validation error:', error);
      alert(error.response?.data?.message || 'Invalid coupon code');
      setAppliedCoupon(null);
      setDiscountAmount(0);
    },
  });
  const calculateDiscount = (coupon: any, totalAmount: number) => {
    if (!coupon) {
      setDiscountAmount(0);
      return;
    }
    let discount = 0;
    if (coupon.discountType === 'PERCENTAGE' && coupon.discountValue > 0) {
      discount = (totalAmount * coupon.discountValue) / 100;
    } else if (coupon.discountType === 'FIXED_AMOUNT' && coupon.discountValue > 0) {
      discount = coupon.discountValue;
    }
    discount = Math.min(discount, totalAmount);
    setDiscountAmount(discount);
  };
  const handleApplyCoupon = () => {
    if (!couponCode.trim() || !cartData?.totalAmount) return;
    validateCouponMutation.mutate({
      code: couponCode.trim(),
      amount: cartData.totalAmount
    });
  };
  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setDiscountAmount(0);
    setCouponCode('');
  };
  const resetAddressForm = () => {
    setNewAddress({
      title: '',
      fullName: '',
      phone: '',
      addressLine: '',
      city: '',
      district: '',
      postalCode: '',
      detailedAddress: '',
      neighborhood: '',
      street: '',
    });
  };
  const handlePlaceOrder = () => {
    if (!cart?.data) return;
    let orderData;
    if (useDirectShipping) {
      const requiredFields = ['fullName', 'phone', 'addressLine', 'city', 'district', 'postalCode'];
      const missingFields = requiredFields.filter(field => !directShippingAddress[field as keyof typeof directShippingAddress]);
      if (missingFields.length > 0) {
        alert(`Please fill in all required fields: ${missingFields.join(', ')}`);
        return;
      }
      orderData = {
        items: cart.data.cartItems.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        directShippingAddress: directShippingAddress,
        couponCode: appliedCoupon?.code || undefined,
        paymentMethod: paymentMethod,
      };
    } else {
      if (!selectedAddressId) {
        alert('Please select a shipping address');
        return;
      }
      orderData = {
        items: cart.data.cartItems.map((item: any) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        shippingAddressId: selectedAddressId,
        couponCode: appliedCoupon?.code || undefined,
        paymentMethod: paymentMethod,
      };
    }
    createOrderMutation.mutate(orderData);
  };
  const handleAddressSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createAddressMutation.mutate(newAddress);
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
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Please sign in to continue with checkout</h2>
          <p className="text-gray-600 mb-6">
            You need to be logged in to place an order. Your cart items will be preserved.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button onClick={() => navigate('/login', { state: { from: '/checkout' } })}>
              Sign In
            </Button>
            <Button variant="outline" onClick={() => navigate('/register', { state: { from: '/checkout' } })}>
              Create Account
            </Button>
          </div>
          <div className="mt-6">
            <Button variant="ghost" onClick={() => navigate('/cart')}>
              ← Back to Cart
            </Button>
          </div>
        </div>
      </div>
    );
  }
  if (cartLoading || !cart?.data || cart.data.cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <Button onClick={() => navigate('/products')}>
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }
  const cartData = cart.data;
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center mb-8">
        <Button variant="outline" onClick={() => navigate('/cart')} className="mr-4">
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Cart
        </Button>
        <h1 className="text-3xl font-bold">Checkout</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {}
        <div className="lg:col-span-2 space-y-6">
          {}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <MapPin className="h-5 w-5 mr-2" />
                Shipping Address
              </CardTitle>
            </CardHeader>
            <CardContent>
              {addressesLoading ? (
                <div>Loading addresses...</div>
              ) : (
                <div className="space-y-4">
                  {}
                  <div className="flex space-x-4 mb-4">
                    <Button
                      type="button"
                      variant={!useDirectShipping ? "default" : "outline"}
                      onClick={() => setUseDirectShipping(false)}
                      className="flex-1"
                    >
                      Use Saved Address
                    </Button>
                    <Button
                      type="button"
                      variant={useDirectShipping ? "default" : "outline"}
                      onClick={() => setUseDirectShipping(true)}
                      className="flex-1"
                    >
                      Enter New Address
                    </Button>
                  </div>
                  {!useDirectShipping ? (
                    <>
                      {}
                      {addresses?.map((address) => (
                        <div
                          key={address.id}
                          className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                            selectedAddressId === address.id
                              ? 'border-blue-500 bg-blue-50'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                          onClick={() => setSelectedAddressId(address.id)}
                        >
                          <div className="flex items-start justify-between">
                            <div>
                              <div className="font-medium">
                                {address.title} - {address.fullName}
                              </div>
                              <div className="text-sm text-gray-600 mt-1">
                                {address.addressLine}
                              </div>
                              <div className="text-sm text-gray-600">
                                {address.neighborhood}, {address.street}
                              </div>
                              <div className="text-sm text-gray-600">
                                {address.district}, {address.city} {address.postalCode}
                              </div>
                              <div className="text-sm text-gray-600">
                                {address.phone}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))}
                      <Button
                        variant="outline"
                        onClick={() => setShowAddressForm(!showAddressForm)}
                        className="w-full"
                      >
                        <Plus className="h-4 w-4 mr-2" />
                        Add New Address
                      </Button>
                      {showAddressForm && (
                        <form onSubmit={handleAddressSubmit} className="space-y-4 p-4 border rounded-lg bg-gray-50">
                          <Input
                            placeholder="Address Title (e.g., Home, Work)"
                            value={newAddress.title}
                            onChange={(e) => setNewAddress({ ...newAddress, title: e.target.value })}
                            required
                          />
                          <Input
                            placeholder="Full Name"
                            value={newAddress.fullName}
                            onChange={(e) => setNewAddress({ ...newAddress, fullName: e.target.value })}
                            required
                          />
                          <Input
                            placeholder="Phone Number"
                            value={newAddress.phone}
                            onChange={(e) => setNewAddress({ ...newAddress, phone: e.target.value })}
                            required
                          />
                          <Input
                            placeholder="Address Line"
                            value={newAddress.addressLine}
                            onChange={(e) => setNewAddress({ ...newAddress, addressLine: e.target.value })}
                            required
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <Input
                              placeholder="Neighborhood"
                              value={newAddress.neighborhood}
                              onChange={(e) => setNewAddress({ ...newAddress, neighborhood: e.target.value })}
                              required
                            />
                            <Input
                              placeholder="Street"
                              value={newAddress.street}
                              onChange={(e) => setNewAddress({ ...newAddress, street: e.target.value })}
                              required
                            />
                          </div>
                          <div className="grid grid-cols-3 gap-4">
                            <Input
                              placeholder="District"
                              value={newAddress.district}
                              onChange={(e) => setNewAddress({ ...newAddress, district: e.target.value })}
                              required
                            />
                            <Input
                              placeholder="City"
                              value={newAddress.city}
                              onChange={(e) => setNewAddress({ ...newAddress, city: e.target.value })}
                              required
                            />
                            <Input
                              placeholder="Postal Code"
                              value={newAddress.postalCode}
                              onChange={(e) => setNewAddress({ ...newAddress, postalCode: e.target.value })}
                              required
                            />
                          </div>
                          <Input
                            placeholder="Detailed Address (Optional)"
                            value={newAddress.detailedAddress}
                            onChange={(e) => setNewAddress({ ...newAddress, detailedAddress: e.target.value })}
                          />
                          <div className="flex space-x-2">
                            <Button type="submit" disabled={createAddressMutation.isPending}>
                              {createAddressMutation.isPending ? 'Adding...' : 'Add Address'}
                            </Button>
                            <Button type="button" variant="outline" onClick={() => setShowAddressForm(false)}>
                              Cancel
                            </Button>
                          </div>
                        </form>
                      )}
                    </>
                  ) : (
                    <>
                      {}
                      <div className="space-y-4 p-4 border rounded-lg bg-blue-50">
                        <h4 className="font-medium text-blue-900">Enter Shipping Address</h4>
                        <Input
                          placeholder="Full Name *"
                          value={directShippingAddress.fullName}
                          onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, fullName: e.target.value })}
                          required
                        />
                        <Input
                          placeholder="Phone Number *"
                          value={directShippingAddress.phone}
                          onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, phone: e.target.value })}
                          required
                        />
                        <Input
                          placeholder="Address Line *"
                          value={directShippingAddress.addressLine}
                          onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, addressLine: e.target.value })}
                          required
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            placeholder="Neighborhood"
                            value={directShippingAddress.neighborhood}
                            onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, neighborhood: e.target.value })}
                          />
                          <Input
                            placeholder="Street"
                            value={directShippingAddress.street}
                            onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, street: e.target.value })}
                          />
                        </div>
                        <div className="grid grid-cols-3 gap-4">
                          <Input
                            placeholder="District *"
                            value={directShippingAddress.district}
                            onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, district: e.target.value })}
                            required
                          />
                          <Input
                            placeholder="City *"
                            value={directShippingAddress.city}
                            onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, city: e.target.value })}
                            required
                          />
                          <Input
                            placeholder="Postal Code *"
                            value={directShippingAddress.postalCode}
                            onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, postalCode: e.target.value })}
                            required
                          />
                        </div>
                        <Input
                          placeholder="Detailed Address (Optional)"
                          value={directShippingAddress.detailedAddress}
                          onChange={(e) => setDirectShippingAddress({ ...directShippingAddress, detailedAddress: e.target.value })}
                        />
                        <p className="text-sm text-blue-700">* Required fields</p>
                      </div>
                    </>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
          {}
          <Card>
            <CardHeader>
              <CardTitle>Coupon Code</CardTitle>
            </CardHeader>
            <CardContent>
              {appliedCoupon ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <Check className="h-5 w-5 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800">{appliedCoupon.code}</p>
                        <p className="text-sm text-green-600">
                          {appliedCoupon.discountType === 'PERCENTAGE' 
                            ? `${appliedCoupon.discountValue}% discount` 
                            : `$${appliedCoupon.discountValue} off`}
                        </p>
                      </div>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={handleRemoveCoupon}
                      className="text-green-600 hover:text-green-700"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Enter coupon code (optional)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="flex-grow"
                    />
                    <Button 
                      variant="outline" 
                      onClick={handleApplyCoupon}
                      disabled={!couponCode.trim() || validateCouponMutation.isPending}
                    >
                      {validateCouponMutation.isPending ? 'Validating...' : 'Apply'}
                    </Button>
                  </div>
                  <p className="text-sm text-gray-600">
                    Enter a valid coupon code to get discount on your order.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
          {}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <CreditCard className="h-5 w-5 mr-2" />
                Payment Method
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {}
                <div className="space-y-3">
                  <div 
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === 'CREDIT_CARD' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setPaymentMethod('CREDIT_CARD')}
                  >
                    <div className="flex items-center space-x-3">
                      <input 
                        type="radio" 
                        name="paymentMethod"
                        checked={paymentMethod === 'CREDIT_CARD'}
                        onChange={() => setPaymentMethod('CREDIT_CARD')}
                        className="text-blue-600"
                      />
                      <CreditCard className="h-5 w-5" />
                      <div>
                        <div className="font-medium">Credit Card</div>
                        <div className="text-sm text-gray-600">Pay securely with your credit card</div>
                      </div>
                    </div>
                  </div>
                  <div 
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === 'PAYPAL' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setPaymentMethod('PAYPAL')}
                  >
                    <div className="flex items-center space-x-3">
                      <input 
                        type="radio" 
                        name="paymentMethod"
                        checked={paymentMethod === 'PAYPAL'}
                        onChange={() => setPaymentMethod('PAYPAL')}
                        className="text-blue-600"
                      />
                      <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center">
                        <span className="text-white text-xs font-bold">P</span>
                      </div>
                      <div>
                        <div className="font-medium">PayPal</div>
                        <div className="text-sm text-gray-600">Pay with your PayPal account</div>
                      </div>
                    </div>
                  </div>
                  <div 
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === 'CASH_ON_DELIVERY' 
                        ? 'border-blue-500 bg-blue-50' 
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setPaymentMethod('CASH_ON_DELIVERY')}
                  >
                    <div className="flex items-center space-x-3">
                      <input 
                        type="radio" 
                        name="paymentMethod"
                        checked={paymentMethod === 'CASH_ON_DELIVERY'}
                        onChange={() => setPaymentMethod('CASH_ON_DELIVERY')}
                        className="text-blue-600"
                      />
                      <div className="w-5 h-5 bg-green-600 rounded flex items-center justify-center">
                        <span className="text-white text-xs font-bold">$</span>
                      </div>
                      <div>
                        <div className="font-medium">Cash on Delivery</div>
                        <div className="text-sm text-gray-600">Pay when your order is delivered</div>
                      </div>
                    </div>
                  </div>
                </div>
                {}
                <div className="p-4 border rounded-lg bg-gray-50">
                  {paymentMethod === 'CREDIT_CARD' && (
                    <div className="text-sm text-gray-600">
                      <p className="font-medium mb-2">Credit Card Payment</p>
                      <p>Your payment will be processed securely using industry-standard encryption.</p>
                    </div>
                  )}
                  {paymentMethod === 'PAYPAL' && (
                    <div className="text-sm text-gray-600">
                      <p className="font-medium mb-2">PayPal Payment</p>
                      <p>You will be redirected to PayPal to complete your payment securely.</p>
                    </div>
                  )}
                  {paymentMethod === 'CASH_ON_DELIVERY' && (
                    <div className="text-sm text-gray-600">
                      <p className="font-medium mb-2">Cash on Delivery</p>
                      <p>Pay in cash when your order is delivered to your doorstep. Please have the exact amount ready.</p>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        {}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle>Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {}
              <div className="space-y-3">
                {cartData.cartItems.map((item: any) => (
                  <div key={item.id} className="flex items-center space-x-3">
                    <img
                      src={item.productImageUrl || '/placeholder-product.jpg'}
                      alt={item.productName}
                      className="w-12 h-12 object-cover rounded"
                    />
                    <div className="flex-grow">
                      <div className="text-sm font-medium">{item.productName}</div>
                      <div className="text-xs text-gray-600">Qty: {item.quantity}</div>
                    </div>
                    <div className="text-sm font-medium">
                      ${item.itemTotal.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>${cartData.totalAmount.toFixed(2)}</span>
                </div>
                {appliedCoupon && discountAmount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount ({appliedCoupon.code})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>Free</span>
                </div>
                <div className="border-t pt-2">
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total</span>
                    <span>${(cartData.totalAmount - discountAmount).toFixed(2)}</span>
                  </div>
                </div>
              </div>
              <Button
                onClick={handlePlaceOrder}
                disabled={
                  (!useDirectShipping && !selectedAddressId) || 
                  (useDirectShipping && (!directShippingAddress.fullName || !directShippingAddress.phone || !directShippingAddress.addressLine || !directShippingAddress.city || !directShippingAddress.district || !directShippingAddress.postalCode)) ||
                  createOrderMutation.isPending
                }
                className="w-full"
                size="lg"
              >
                {createOrderMutation.isPending ? 'Placing Order...' : 'Place Order'}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
export default CheckoutPage;
