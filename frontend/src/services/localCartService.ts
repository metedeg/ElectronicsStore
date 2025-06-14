import { CartResponse, CartRequest, CartItemResponse } from '../types';
const LOCAL_CART_KEY = 'guestCart';
export interface LocalCartItem {
  productId: number;
  productName: string;
  productImageUrl: string | null;
  productPrice: number;
  quantity: number;
  inStock: boolean;
}
export interface LocalCart {
  items: LocalCartItem[];
  totalAmount: number;
  totalItems: number;
  updatedAt: string;
}
export const localCartService = {
  getLocalCart: (): LocalCart => {
    try {
      const cartData = localStorage.getItem(LOCAL_CART_KEY);
      if (cartData) {
        return JSON.parse(cartData);
      }
    } catch (error) {
      console.error('Error reading local cart:', error);
    }
    return {
      items: [],
      totalAmount: 0,
      totalItems: 0,
      updatedAt: new Date().toISOString(),
    };
  },
  saveLocalCart: (cart: LocalCart): void => {
    try {
      localStorage.setItem(LOCAL_CART_KEY, JSON.stringify(cart));
    } catch (error) {
      console.error('Error saving local cart:', error);
    }
  },
  addToLocalCart: (productId: number, productName: string, productImageUrl: string | null, productPrice: number, quantity: number = 1): LocalCart => {
    const cart = localCartService.getLocalCart();
    const existingItemIndex = cart.items.findIndex(item => item.productId === productId);
    if (existingItemIndex >= 0) {
      cart.items[existingItemIndex].quantity += quantity;
    } else {
      cart.items.push({
        productId,
        productName,
        productImageUrl,
        productPrice,
        quantity,
        inStock: true, // Assume in stock for local cart
      });
    }
    cart.totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
    cart.totalAmount = cart.items.reduce((total, item) => total + (item.productPrice * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();
    localCartService.saveLocalCart(cart);
    return cart;
  },
  updateLocalCartItem: (productId: number, quantity: number): LocalCart => {
    const cart = localCartService.getLocalCart();
    const itemIndex = cart.items.findIndex(item => item.productId === productId);
    if (itemIndex >= 0) {
      if (quantity <= 0) {
        cart.items.splice(itemIndex, 1);
      } else {
        cart.items[itemIndex].quantity = quantity;
      }
      cart.totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
      cart.totalAmount = cart.items.reduce((total, item) => total + (item.productPrice * item.quantity), 0);
      cart.updatedAt = new Date().toISOString();
      localCartService.saveLocalCart(cart);
    }
    return cart;
  },
  removeFromLocalCart: (productId: number): LocalCart => {
    const cart = localCartService.getLocalCart();
    cart.items = cart.items.filter(item => item.productId !== productId);
    cart.totalItems = cart.items.reduce((total, item) => total + item.quantity, 0);
    cart.totalAmount = cart.items.reduce((total, item) => total + (item.productPrice * item.quantity), 0);
    cart.updatedAt = new Date().toISOString();
    localCartService.saveLocalCart(cart);
    return cart;
  },
  clearLocalCart: (): void => {
    localStorage.removeItem(LOCAL_CART_KEY);
  },
  convertToCartResponse: (localCart: LocalCart): CartResponse => {
    return {
      id: 0, // Local cart doesn't have an ID
      userId: 0, // Guest user
      userEmail: 'guest',
      cartItems: localCart.items.map((item, index) => ({
        id: index + 1, // Generate temporary IDs
        productId: item.productId,
        productName: item.productName,
        productImageUrl: item.productImageUrl,
        productPrice: item.productPrice,
        quantity: item.quantity,
        itemTotal: item.productPrice * item.quantity,
        inStock: item.inStock,
      })),
      totalAmount: localCart.totalAmount,
      totalItems: localCart.totalItems,
      createdAt: localCart.updatedAt,
      updatedAt: localCart.updatedAt,
      isEmpty: localCart.items.length === 0,
    };
  },
  getLocalCartItemCount: (): number => {
    const cart = localCartService.getLocalCart();
    return cart.totalItems;
  },
};
