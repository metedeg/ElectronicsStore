package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.CartRequest;
import com.myshop.electronicsstorebackend.dto.CartResponse;
import com.myshop.electronicsstorebackend.service.ICartService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {
    private final ICartService cartService;
    @GetMapping
    public ResponseEntity<ApiResponse<CartResponse>> getCart(Principal principal) {
        try {
            CartResponse response = cartService.getCartByUserEmail(principal.getName());
            return ResponseUtil.success("Cart retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve cart: " + e.getMessage());
        }
    }
    @PostMapping("/add")
    public ResponseEntity<ApiResponse<CartResponse>> addToCart(
            @RequestBody CartRequest request,
            Principal principal) {
        try {
            CartResponse response = cartService.addToCart(principal.getName(), request);
            return ResponseUtil.success("Item added to cart successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to add item to cart: " + e.getMessage());
        }
    }
    @PutMapping("/update")
    public ResponseEntity<ApiResponse<CartResponse>> updateCartItem(
            @RequestBody CartRequest request,
            Principal principal) {
        try {
            CartResponse response = cartService.updateCartItem(principal.getName(), request);
            return ResponseUtil.success("Cart item updated successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to update cart item: " + e.getMessage());
        }
    }
    @DeleteMapping("/remove/{productId}")
    public ResponseEntity<ApiResponse<CartResponse>> removeFromCart(
            @PathVariable Long productId,
            Principal principal) {
        try {
            CartResponse response = cartService.removeFromCart(principal.getName(), productId);
            return ResponseUtil.success("Item removed from cart successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to remove item from cart: " + e.getMessage());
        }
    }
    @DeleteMapping("/clear")
    public ResponseEntity<ApiResponse<Void>> clearCart(Principal principal) {
        try {
            cartService.clearCart(principal.getName());
            return ResponseUtil.success("Cart cleared successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to clear cart: " + e.getMessage());
        }
    }
    @PostMapping("/merge")
    public ResponseEntity<ApiResponse<CartResponse>> mergeGuestCart(
            @RequestBody CartResponse guestCart,
            Principal principal) {
        try {
            CartResponse response = cartService.mergeGuestCart(principal.getName(), guestCart);
            return ResponseUtil.success("Guest cart merged successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to merge guest cart: " + e.getMessage());
        }
    }
    @GetMapping("/count")
    public ResponseEntity<ApiResponse<Integer>> getCartItemCount(Principal principal) {
        try {
            Integer count = cartService.getCartItemCount(principal.getName());
            return ResponseUtil.success("Cart item count retrieved successfully", count);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to get cart item count: " + e.getMessage());
        }
    }
    @PostMapping("/cleanup")
    public ResponseEntity<ApiResponse<Void>> cleanupInactiveCarts() {
        try {
            cartService.cleanupInactiveCarts();
            return ResponseUtil.success("Inactive carts cleaned up successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to cleanup inactive carts: " + e.getMessage());
        }
    }
}
