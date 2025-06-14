import React from 'react';
import { Card, CardContent } from '../ui/card';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { CartItemResponse } from '../types';
import { useCart } from '../hooks/useCart';
import { Minus, Plus, Trash2 } from 'lucide-react';
import ProductImage from './ProductImage';
interface CartItemProps {
  item: CartItemResponse;
}
const CartItem: React.FC<CartItemProps> = ({ item }) => {
  const { updateCartItem, removeFromCart, isUpdatingCart, isRemovingFromCart } = useCart();
  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity > 0) {
      updateCartItem({ productId: item.productId, quantity: newQuantity });
    }
  };
  const handleRemove = () => {
    removeFromCart(item.productId);
  };
  return (
    <Card className="mb-4">
      <CardContent className="p-4">
        <div className="flex items-center space-x-4">
          {}
          <div className="flex-shrink-0">
            <ProductImage
              src={item.productImageUrl}
              alt={item.productName}
              className="w-20 h-20 object-cover rounded-lg"
            />
          </div>
          {}
          <div className="flex-grow">
            <h3 className="text-lg font-semibold text-gray-900">
              {item.productName}
            </h3>
            <p className="text-lg font-bold text-blue-600 mt-1">
              ${item.productPrice.toFixed(2)}
            </p>
          </div>
          {}
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuantityChange(item.quantity - 1)}
              disabled={item.quantity <= 1 || isUpdatingCart}
              className="h-8 w-8 p-0"
            >
              <Minus className="h-4 w-4" />
            </Button>
            <Input
              type="number"
              value={item.quantity}
              onChange={(e) => {
                const value = parseInt(e.target.value);
                if (!isNaN(value)) {
                  handleQuantityChange(value);
                }
              }}
              className="w-16 text-center"
              min="1"
              disabled={isUpdatingCart}
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleQuantityChange(item.quantity + 1)}
              disabled={!item.inStock || isUpdatingCart}
              className="h-8 w-8 p-0"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          {}
          <div className="text-right">
            <p className="text-lg font-bold text-gray-900">
              ${item.itemTotal.toFixed(2)}
            </p>
            <p className="text-sm text-gray-500">
              {item.quantity} × ${item.productPrice.toFixed(2)}
            </p>
          </div>
          {}
          <Button
            variant="outline"
            size="sm"
            onClick={handleRemove}
            disabled={isRemovingFromCart}
            className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
        {}
        {!item.inStock && (
          <div className="mt-2 text-sm text-red-600">
            Out of stock
          </div>
        )}
      </CardContent>
    </Card>
  );
};
export default CartItem;
