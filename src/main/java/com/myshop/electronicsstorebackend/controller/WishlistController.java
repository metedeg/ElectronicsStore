package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.WishlistRequest;
import com.myshop.electronicsstorebackend.dto.WishlistResponse;
import com.myshop.electronicsstorebackend.service.IWishlistService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
@RestController
@RequestMapping("/api/wishlist")
@RequiredArgsConstructor
public class WishlistController {
    private final IWishlistService wishlistService;
    @PostMapping("/add")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<WishlistResponse>> addToWishlist(
            @RequestBody WishlistRequest request,
            Principal principal) {
        WishlistResponse wishlist = wishlistService.addToWishlist(request, principal.getName());
        return ResponseUtil.created("Product added to wishlist successfully", wishlist);
    }
    @DeleteMapping("/remove/{productId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<String>> removeFromWishlist(
            @PathVariable Long productId,
            Principal principal) {
        wishlistService.removeFromWishlist(productId, principal.getName());
        return ResponseUtil.success("Product removed from wishlist successfully");
    }
    @GetMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<WishlistResponse>>> getWishlist(Principal principal) {
        List<WishlistResponse> wishlist = wishlistService.getUserWishlist(principal.getName());
        return ResponseUtil.success("Wishlist retrieved successfully", wishlist);
    }
    @DeleteMapping("/clear")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<String>> clearWishlist(Principal principal) {
        wishlistService.clearWishlist(principal.getName());
        return ResponseUtil.success("Wishlist cleared successfully");
    }
    @GetMapping("/check/{productId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Boolean>> isProductInWishlist(
            @PathVariable Long productId,
            Principal principal) {
        Boolean isInWishlist = wishlistService.isProductInWishlist(productId, principal.getName());
        return ResponseUtil.success("Wishlist status checked successfully", isInWishlist);
    }
    @GetMapping("/count")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Long>> getWishlistItemCount(Principal principal) {
        Long count = wishlistService.getWishlistItemCount(principal.getName());
        return ResponseUtil.success("Wishlist item count retrieved successfully", count);
    }
}
