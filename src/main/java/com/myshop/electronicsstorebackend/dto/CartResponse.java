package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
public record CartResponse(
        Long id,
        Long userId,
        String userEmail,
        List<CartItemResponse> cartItems,
        BigDecimal totalAmount,
        Integer totalItems,
        LocalDateTime createdAt,
        LocalDateTime updatedAt,
        Boolean isEmpty
) {
    public CartResponse {
        Objects.requireNonNull(id, "ID cannot be null");
        Objects.requireNonNull(userId, "User ID cannot be null");
        Objects.requireNonNull(userEmail, "User email cannot be null");
        Objects.requireNonNull(cartItems, "Cart items cannot be null");
        Objects.requireNonNull(totalAmount, "Total amount cannot be null");
        Objects.requireNonNull(totalItems, "Total items cannot be null");
        Objects.requireNonNull(createdAt, "Created at cannot be null");
        Objects.requireNonNull(updatedAt, "Updated at cannot be null");
        Objects.requireNonNull(isEmpty, "Is empty status cannot be null");
    }
}
