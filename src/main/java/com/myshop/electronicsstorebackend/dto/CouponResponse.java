package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record CouponResponse(
        Long id,
        String code,
        String discountType,
        BigDecimal discountValue,
        BigDecimal minimumOrderAmount,
        Integer maxUsageCount,
        Integer currentUsageCount,
        Boolean isActive,
        LocalDateTime expiryDate,
        LocalDateTime createdAt
) {}
