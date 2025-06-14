package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.WishlistRequest;
import com.myshop.electronicsstorebackend.dto.WishlistResponse;
import java.util.List;
public interface IWishlistService {
    WishlistResponse addToWishlist(WishlistRequest request, String userEmail);
    void removeFromWishlist(Long productId, String userEmail);
    List<WishlistResponse> getUserWishlist(String userEmail);
    void clearWishlist(String userEmail);
    boolean isProductInWishlist(Long productId, String userEmail);
    Long getWishlistItemCount(String userEmail);
}
