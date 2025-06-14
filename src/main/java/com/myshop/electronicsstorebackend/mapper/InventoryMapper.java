package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.InventoryMovementResponse;
import com.myshop.electronicsstorebackend.dto.StockAlertResponse;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.StockAlert;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
@Component
public class InventoryMapper {
    public InventoryMovement toInventoryMovement(Product product, 
                                               InventoryMovement.MovementType movementType,
                                               Integer quantity, 
                                               Integer previousStock,
                                               Integer newStock,
                                               String reason, 
                                               String reference, 
                                               User createdBy) {
        return InventoryMovement.builder()
                .product(product)
                .movementType(movementType)
                .quantity(quantity)
                .previousStock(previousStock)
                .newStock(newStock)
                .reason(reason)
                .reference(reference)
                .createdBy(createdBy)
                .createdAt(LocalDateTime.now())
                .build();
    }
    public InventoryMovementResponse toInventoryMovementResponse(InventoryMovement movement) {
        return new InventoryMovementResponse(
                movement.getId(),
                movement.getProduct().getId(),
                movement.getProduct().getName(),
                movement.getMovementType(),
                movement.getQuantity(),
                movement.getPreviousStock(),
                movement.getNewStock(),
                movement.getReason(),
                movement.getReference(),
                movement.getCreatedBy() != null ? 
                    movement.getCreatedBy().getFirstName() + " " + movement.getCreatedBy().getLastName() : null,
                movement.getCreatedBy() != null ? movement.getCreatedBy().getEmail() : null,
                movement.getCreatedAt()
        );
    }
    public List<InventoryMovementResponse> toInventoryMovementResponseList(List<InventoryMovement> movements) {
        return movements.stream()
                .map(this::toInventoryMovementResponse)
                .collect(Collectors.toList());
    }
    public StockAlert toStockAlert(Product product, Integer threshold, Integer currentStock) {
        return StockAlert.builder()
                .product(product)
                .threshold(threshold)
                .currentStock(currentStock)
                .status(StockAlert.AlertStatus.ACTIVE)
                .createdAt(LocalDateTime.now())
                .build();
    }
    public StockAlertResponse toStockAlertResponse(StockAlert alert) {
        boolean isUrgent = alert.getCurrentStock() == 0 || 
                          alert.getCurrentStock() <= (alert.getThreshold() * 0.5);
        return new StockAlertResponse(
                alert.getId(),
                alert.getProduct().getId(),
                alert.getProduct().getName(),
                "SKU-" + alert.getProduct().getId(), // Generate SKU from product ID
                alert.getThreshold(),
                alert.getCurrentStock(),
                alert.getStatus(),
                alert.getCreatedAt(),
                alert.getResolvedAt(),
                alert.getResolvedBy() != null ? 
                    alert.getResolvedBy().getFirstName() + " " + alert.getResolvedBy().getLastName() : null,
                alert.getResolvedBy() != null ? alert.getResolvedBy().getEmail() : null,
                alert.getNotes(),
                isUrgent
        );
    }
    public List<StockAlertResponse> toStockAlertResponseList(List<StockAlert> alerts) {
        return alerts.stream()
                .map(this::toStockAlertResponse)
                .collect(Collectors.toList());
    }
}
