package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record OrderItemRequest(
        Long productId,
        Integer quantity
) {
    public OrderItemRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(quantity, "Quantity cannot be null");
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than zero");
        }
    }
}
