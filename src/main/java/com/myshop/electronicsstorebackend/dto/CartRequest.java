package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record CartRequest(
        Long productId,
        Integer quantity
) {
    public CartRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(quantity, "Quantity cannot be null");
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }
        if (quantity > 100) {
            throw new IllegalArgumentException("Quantity cannot exceed 100");
        }
    }
}
