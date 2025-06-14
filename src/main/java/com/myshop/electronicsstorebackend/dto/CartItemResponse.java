package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.util.Objects;
public record CartItemResponse(
        Long id,
        Long productId,
        String productName,
        String productImageUrl,
        BigDecimal productPrice,
        Integer quantity,
        BigDecimal itemTotal,
        Boolean inStock
) {
    public CartItemResponse {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(productName, "Product name cannot be null");
        Objects.requireNonNull(productPrice, "Product price cannot be null");
        Objects.requireNonNull(quantity, "Quantity cannot be null");
        Objects.requireNonNull(itemTotal, "Item total cannot be null");
        Objects.requireNonNull(inStock, "In stock status cannot be null");
    }
}
