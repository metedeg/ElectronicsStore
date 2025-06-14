package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record WishlistRequest(
        Long productId
) {
    public WishlistRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
    }
}
