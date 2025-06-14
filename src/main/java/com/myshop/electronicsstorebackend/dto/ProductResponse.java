package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
public record ProductResponse(
        Long id,
        String name,
        String description,
        BigDecimal price,
        BigDecimal discountedPrice,
        Boolean hasDiscount,
        BigDecimal discountPercentage,
        Integer stock,
        String imageUrl,
        String categoryName,
        String brandName
) {}
