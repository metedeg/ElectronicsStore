package com.myshop.electronicsstorebackend.strategy;

// GoF Strategy Pattern: Concrete strategy for inventory stock adjustment operations
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
@Component
@Slf4j
public class StockAdjustmentStrategy implements InventoryUpdateStrategy {
    @Override
    public InventoryMovement execute(Product product, Integer quantity, String reason, String reference, User user) {
        if (!validateOperation(product, quantity)) {
            throw new IllegalArgumentException("Invalid stock adjustment operation");
        }
        Integer previousStock = product.getStock();
        Integer newStock = quantity; // For adjustment, quantity is the new total stock
        Integer adjustmentQuantity = newStock - previousStock;
        product.setStock(newStock);
        InventoryMovement movement = InventoryMovement.builder()
                .product(product)
                .movementType(InventoryMovement.MovementType.ADJUSTMENT)
                .quantity(Math.abs(adjustmentQuantity)) // Store absolute value
                .previousStock(previousStock)
                .newStock(newStock)
                .reason(reason)
                .reference(reference)
                .createdBy(user)
                .build();
        log.info("Stock adjusted for product {}: {} -> {} (adjustment: {})", 
                product.getId(), previousStock, newStock, adjustmentQuantity);
        return movement;
    }
    @Override
    public String getUpdateType() {
        return "ADJUSTMENT";
    }
    @Override
    public boolean validateOperation(Product product, Integer quantity) {
        if (product == null) {
            log.error("Product cannot be null for stock adjustment operation");
            return false;
        }
        if (quantity == null || quantity < 0) {
            log.error("New stock quantity cannot be negative for adjustment operation");
            return false;
        }
        if (quantity > 100000) {
            log.error("New stock quantity cannot exceed 100,000 for adjustment operation");
            return false;
        }
        return true;
    }
}
