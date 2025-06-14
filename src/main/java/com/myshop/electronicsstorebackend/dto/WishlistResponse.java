package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public record WishlistResponse(
        Long wishlistId,
        Long productId,
        String productName,
        String productDescription,
        String imageUrl,
        BigDecimal price,
        String categoryName,
        String brandName,
        LocalDateTime addedAt
) {}
