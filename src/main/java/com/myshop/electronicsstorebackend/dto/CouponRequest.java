package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Objects;
public record CouponRequest(
        String code,
        Integer discountPercentage,
        BigDecimal discountAmount,
        BigDecimal minimumOrderAmount,
        Integer usageLimit,
        String expiryDate,
        Boolean active
) {
    public CouponRequest {
        Objects.requireNonNull(code, "Coupon code cannot be null");
        Objects.requireNonNull(expiryDate, "Expiry date cannot be null");
        if (code.isBlank()) {
            throw new IllegalArgumentException("Coupon code cannot be blank");
        }
        if (discountPercentage != null && (discountPercentage < 0 || discountPercentage > 100)) {
            throw new IllegalArgumentException("Discount percentage must be between 0 and 100");
        }
        if (discountAmount != null && discountAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Discount amount cannot be negative");
        }
        if (minimumOrderAmount != null && minimumOrderAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Minimum order amount cannot be negative");
        }
        if (usageLimit != null && usageLimit < 0) {
            throw new IllegalArgumentException("Usage limit cannot be negative");
        }
        if (discountPercentage == null && discountAmount == null) {
            throw new IllegalArgumentException("Either discount percentage or discount amount must be provided");
        }
        if (discountPercentage != null && discountAmount != null) {
            throw new IllegalArgumentException("Cannot have both discount percentage and discount amount");
        }
    }
    public LocalDateTime getExpiryDateTime() {
        try {
            if (expiryDate.contains("T")) {
                return LocalDateTime.parse(expiryDate);
            }
            LocalDate date = LocalDate.parse(expiryDate);
            return date.atTime(23, 59, 59);
        } catch (Exception e) {
            throw new IllegalArgumentException("Invalid date format. Use YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss");
        }
    }
}
