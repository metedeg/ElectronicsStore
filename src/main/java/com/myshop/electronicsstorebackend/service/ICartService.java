package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.CartRequest;
import com.myshop.electronicsstorebackend.dto.CartResponse;
public interface ICartService {
    CartResponse getCartByUserEmail(String userEmail);
    CartResponse addToCart(String userEmail, CartRequest request);
    CartResponse updateCartItem(String userEmail, CartRequest request);
    CartResponse removeFromCart(String userEmail, Long productId);
    void clearCart(String userEmail);
    CartResponse mergeGuestCart(String userEmail, CartResponse guestCart);
    Integer getCartItemCount(String userEmail);
    void cleanupInactiveCarts();
}
