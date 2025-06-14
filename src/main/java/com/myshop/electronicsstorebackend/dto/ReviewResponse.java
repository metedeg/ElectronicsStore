package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
public record ReviewResponse(
        Long id,
        String userName,
        String userEmail,
        Long productId,
        String productName,
        Integer rating,
        String comment,
        LocalDateTime createdAt
) {}
