package com.myshop.electronicsstorebackend.dto;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import java.util.Objects;
public record InventoryMovementRequest(
        Long productId,
        InventoryMovement.MovementType movementType,
        Integer quantity,
        String reason,
        String reference
) {
    public InventoryMovementRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(movementType, "Movement type cannot be null");
        Objects.requireNonNull(quantity, "Quantity cannot be null");
        if (quantity <= 0) {
            throw new IllegalArgumentException("Quantity must be greater than 0");
        }
        if (quantity > 10000) {
            throw new IllegalArgumentException("Quantity cannot exceed 10,000");
        }
        if (reason != null && reason.length() > 500) {
            throw new IllegalArgumentException("Reason cannot exceed 500 characters");
        }
        if (reference != null && reference.length() > 100) {
            throw new IllegalArgumentException("Reference cannot exceed 100 characters");
        }
    }
}
