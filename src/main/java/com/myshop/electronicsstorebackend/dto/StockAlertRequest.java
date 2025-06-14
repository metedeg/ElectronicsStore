package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record StockAlertRequest(
        Long productId,
        Integer threshold,
        String notes
) {
    public StockAlertRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(threshold, "Threshold cannot be null");
        if (threshold < 0) {
            throw new IllegalArgumentException("Threshold cannot be negative");
        }
        if (threshold > 1000) {
            throw new IllegalArgumentException("Threshold cannot exceed 1,000");
        }
        if (notes != null && notes.length() > 500) {
            throw new IllegalArgumentException("Notes cannot exceed 500 characters");
        }
    }
}
