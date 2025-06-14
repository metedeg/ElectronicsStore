package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record ProductDiscountResponse(
    Long id,
    Long productId,
    String productName,
    BigDecimal discountPercentage,
    String description,
    LocalDateTime startDate,
    LocalDateTime endDate,
    Boolean isActive,
    Boolean isCurrentlyActive,
    LocalDateTime createdAt,
    String createdBy
) {
}
