package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.util.Objects;
public record CouponValidationRequest(
        String code,
        BigDecimal orderAmount
) {
    public CouponValidationRequest {
        Objects.requireNonNull(code, "Coupon code cannot be null");
        Objects.requireNonNull(orderAmount, "Order amount cannot be null");
        if (code.isBlank()) {
            throw new IllegalArgumentException("Coupon code cannot be blank");
        }
        if (orderAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Order amount must be positive");
        }
    }
}
