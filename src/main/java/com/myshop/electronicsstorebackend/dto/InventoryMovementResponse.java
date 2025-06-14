package com.myshop.electronicsstorebackend.dto;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import java.time.LocalDateTime;
import java.util.Objects;
public record InventoryMovementResponse(
        Long id,
        Long productId,
        String productName,
        InventoryMovement.MovementType movementType,
        Integer quantity,
        Integer previousStock,
        Integer newStock,
        String reason,
        String reference,
        String createdByName,
        String createdByEmail,
        LocalDateTime createdAt
) {
    public InventoryMovementResponse {
        Objects.requireNonNull(id, "ID cannot be null");
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(productName, "Product name cannot be null");
        Objects.requireNonNull(movementType, "Movement type cannot be null");
        Objects.requireNonNull(quantity, "Quantity cannot be null");
        Objects.requireNonNull(previousStock, "Previous stock cannot be null");
        Objects.requireNonNull(newStock, "New stock cannot be null");
        Objects.requireNonNull(createdAt, "Created at cannot be null");
    }
}
