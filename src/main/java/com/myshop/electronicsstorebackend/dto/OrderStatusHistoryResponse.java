package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
import java.util.Objects;
public record OrderStatusHistoryResponse(
        Long id,
        Long orderId,
        String status,
        LocalDateTime updatedAt,
        String description
) {
    public OrderStatusHistoryResponse {
        Objects.requireNonNull(id, "ID cannot be null");
        Objects.requireNonNull(orderId, "Order ID cannot be null");
        Objects.requireNonNull(status, "Status cannot be null");
        Objects.requireNonNull(updatedAt, "Updated at cannot be null");
    }
}
