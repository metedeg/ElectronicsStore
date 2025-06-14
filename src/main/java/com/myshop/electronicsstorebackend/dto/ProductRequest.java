package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.util.Objects;
public record ProductRequest(
        String name,
        String description,
        BigDecimal price,
        Integer stock,
        String imageUrl,
        Long categoryId,
        Long brandId
) {
    public ProductRequest {
        Objects.requireNonNull(name, "Product name cannot be null");
        Objects.requireNonNull(description, "Product description cannot be null");
        Objects.requireNonNull(price, "Product price cannot be null");
        Objects.requireNonNull(stock, "Product stock cannot be null");
        Objects.requireNonNull(categoryId, "Category ID cannot be null");
        Objects.requireNonNull(brandId, "Brand ID cannot be null");
        if (name.isBlank()) {
            throw new IllegalArgumentException("Product name cannot be blank");
        }
        if (price.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Product price cannot be negative");
        }
        if (stock < 0) {
            throw new IllegalArgumentException("Product stock cannot be negative");
        }
    }
}
