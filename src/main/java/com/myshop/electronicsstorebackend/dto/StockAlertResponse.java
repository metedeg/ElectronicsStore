package com.myshop.electronicsstorebackend.dto;
import com.myshop.electronicsstorebackend.entity.StockAlert;
import java.time.LocalDateTime;
import java.util.Objects;
public record StockAlertResponse(
        Long id,
        Long productId,
        String productName,
        String productSku,
        Integer threshold,
        Integer currentStock,
        StockAlert.AlertStatus status,
        LocalDateTime createdAt,
        LocalDateTime resolvedAt,
        String resolvedByName,
        String resolvedByEmail,
        String notes,
        Boolean isUrgent
) {
    public StockAlertResponse {
        Objects.requireNonNull(id, "ID cannot be null");
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(productName, "Product name cannot be null");
        Objects.requireNonNull(threshold, "Threshold cannot be null");
        Objects.requireNonNull(currentStock, "Current stock cannot be null");
        Objects.requireNonNull(status, "Status cannot be null");
        Objects.requireNonNull(createdAt, "Created at cannot be null");
        Objects.requireNonNull(isUrgent, "Is urgent cannot be null");
    }
}
