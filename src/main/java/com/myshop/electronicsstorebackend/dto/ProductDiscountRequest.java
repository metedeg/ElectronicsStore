package com.myshop.electronicsstorebackend.dto;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record ProductDiscountRequest(
    @NotNull(message = "Product ID is required")
    Long productId,
    @NotNull(message = "Discount percentage is required")
    @DecimalMin(value = "0.00", message = "Discount percentage must be at least 0")
    @DecimalMax(value = "100.00", message = "Discount percentage cannot exceed 100")
    BigDecimal discountPercentage,
    @Size(max = 255, message = "Description cannot exceed 255 characters")
    String description,
    @NotNull(message = "Start date is required")
    LocalDateTime startDate,
    LocalDateTime endDate
) {
    public ProductDiscountRequest {
        if (endDate != null && startDate != null && endDate.isBefore(startDate)) {
            throw new IllegalArgumentException("End date must be after start date");
        }
    }
}
