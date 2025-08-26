export interface ApiResponse<T> {
  result: 'SUCCESS' | 'ERROR';
  message: string;
  data: T;
}
export interface UserLoginRequest {
  email: string;
  password: string;
}
export interface UserRegisterRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  phone: string;
}
export interface UserLoginResponse {
  accessToken: string;
  refreshToken: string;
  user: UserResponse;
}
export interface UserResponse {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  enabled: boolean;
  roleName: string;
  createdAt: string;
}
export interface ProductResponse {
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
export interface ProductRequest {
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  imageUrl: string;
  categoryId: number;
  brandId: number;
}
export interface CategoryResponse {
  id: number;
  name: string;
  description: string;
}
export interface CategoryRequest {
  name: string;
  description: string;
}
export interface BrandResponse {
  id: number;
  name: string;
  description: string;
}
export interface BrandRequest {
  name: string;
  description: string;
}
export interface CartResponse {
  id: number;
  userId: number;
  userEmail: string;
  cartItems: CartItemResponse[];
  totalAmount: number; // Will be converted from BigDecimal
  totalItems: number;
  createdAt: string;
  updatedAt: string;
  isEmpty: boolean;
}
export interface CartItemResponse {
  id: number;
  productId: number;
  productName: string;
  productImageUrl: string | null;
  productPrice: number; // Will be converted from BigDecimal
  quantity: number;
  itemTotal: number; // Will be converted from BigDecimal
  inStock: boolean;
}
export interface CartRequest {
  productId: number;
  quantity: number;
}
export interface OrderResponse {
  id: number;
  userId: number;
  customerName: string;
  customerEmail: string;
  orderDate: string;
  status: string;
  totalAmount: number;
  items: OrderItemResponse[];
  shippingAddress: ShippingAddressResponse;
  payment: PaymentResponse;
  coupon?: {
    id: number;
    code: string;
    discountType: string;
    discountValue: number;
  };
}
export interface ShippingAddressResponse {
  id: number;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
  detailedAddress: string;
  neighborhood: string;
  street: string;
}
export interface PaymentResponse {
  id: number;
  amount: number;
  method: string;
  status: string;
  transactionId: string;
  paymentDate?: string;
}
export interface OrderItemResponse {
  id: number;
  product: ProductResponse;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}
export interface OrderRequest {
  items: OrderItemRequest[];
  shippingAddressId?: number;
  directShippingAddress?: {
    fullName: string;
    phone: string;
    addressLine: string;
    city: string;
    district: string;
    postalCode: string;
    detailedAddress?: string;
    neighborhood?: string;
    street?: string;
  };
  couponCode?: string;
  paymentMethod?: 'CREDIT_CARD' | 'PAYPAL' | 'CASH_ON_DELIVERY';
}
export interface OrderItemRequest {
  productId: number;
  quantity: number;
}
export interface UserAddressResponse {
  id: number;
  title: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
  detailedAddress: string;
  neighborhood: string;
  street: string;
}
export interface UserAddressRequest {
  title: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  district: string;
  postalCode: string;
  detailedAddress: string;
  neighborhood: string;
  street: string;
}
export interface WishlistResponse {
  wishlistId: number;
  productId: number;
  productName: string;
  productDescription: string;
  imageUrl: string;
  price: number;
  categoryName: string;
  brandName: string;
  addedAt: string;
}
export interface WishlistRequest {
  productId: number;
}
export interface ReviewResponse {
  id: number;
  userName: string;
  userEmail: string;
  productId: number;
  productName: string;
  rating: number;
  comment: string;
  createdAt: string;
}
export interface ReviewRequest {
  productId: number;
  rating: number;
  comment: string;
}
export interface NotificationResponse {
  id: number;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  referenceId?: number;
}
export interface CouponResponse {
  id: number;
  code: string;
  discountType: string;
  discountValue: number;
  minimumOrderAmount: number;
  maxUsageCount: number;
  currentUsageCount: number;
  isActive: boolean;
  expiryDate: string;
  createdAt: string;
}
export interface SupportTicketResponse {
  id: number;
  subject: string;
  description: string;
  status: string;
  priority: string;
  userEmail: string;
  createdAt: string;
  replies: SupportTicketReplyResponse[];
}
export interface SupportTicketReplyResponse {
  id: number;
  adminEmail: string;
  message: string;
  createdAt: string;
}
export interface SupportTicketRequest {
  subject: string;
  description: string;
  priority: string;
}
export interface SurveyResponse {
  id: number;
  userId: number;
  orderId?: number;
  overallRating?: number;
  productQuality?: number;
  deliverySpeed?: number;
  customerService?: number;
  comments?: string;
  createdAt: string;
  invitationSentAt?: string;
  isInvitationSent: boolean;
  submittedAt?: string;
  isSubmitted: boolean;
  invitationToken?: string;
  averageRating?: number;
}
export interface SurveyRequest {
  overallRating: number;
  productQuality: number;
  deliverySpeed: number;
  customerService: number;
  comments: string;
}
export interface ProductDiscountResponse {
  id: number;
  productId: number;
  productName: string;
  discountPercentage: number;
  description: string;
  startDate: string;
  endDate?: string;
  isActive: boolean;
  isCurrentlyActive: boolean;
  createdAt: string;
  createdBy: string;
}
export interface ProductDiscountRequest {
  productId: number;
  discountPercentage: number;
  description?: string;
  startDate: string;
  endDate?: string;
}
export interface ProductImageResponse {
  id: number;
  productId: number;
  productName: string;
  imageUrl: string;
  imageName: string;
  isPrimary: boolean;
  displayOrder: number;
  uploadedAt: string;
  imageType: string;
  fileSize: number;
}
export interface ProductImageRequest {
  productId: number;
  imageUrl: string;
  imageName: string;
  isPrimary?: boolean;
  displayOrder?: number;
  imageType?: string;
  fileSize?: number;
}
