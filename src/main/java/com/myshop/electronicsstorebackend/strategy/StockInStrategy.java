package com.myshop.electronicsstorebackend.strategy;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
// GoF Strategy Pattern: Concrete strategy for inventory stock increase operations
@Component
@Slf4j
public class StockInStrategy implements InventoryUpdateStrategy {
    @Override
    public InventoryMovement execute(Product product, Integer quantity, String reason, String reference, User user) {
        if (!validateOperation(product, quantity)) {
            throw new IllegalArgumentException("Invalid stock in operation");
        }
        Integer previousStock = product.getStock();
        Integer newStock = previousStock + quantity;
        product.setStock(newStock);
        InventoryMovement movement = InventoryMovement.builder()
                .product(product)
                .movementType(InventoryMovement.MovementType.STOCK_IN)
                .quantity(quantity)
                .previousStock(previousStock)
                .newStock(newStock)
                .reason(reason)
                .reference(reference)
                .createdBy(user)
                .build();
        log.info("Stock increased for product {}: {} -> {} (quantity: {})", 
                product.getId(), previousStock, newStock, quantity);
        return movement;
    }
    @Override
    public String getUpdateType() {
        return "STOCK_IN";
    }
    @Override
    public boolean validateOperation(Product product, Integer quantity) {
        if (product == null) {
            log.error("Product cannot be null for stock in operation");
            return false;
        }
        if (quantity == null || quantity <= 0) {
            log.error("Quantity must be positive for stock in operation");
            return false;
        }
        if (quantity > 10000) {
            log.error("Quantity cannot exceed 10,000 for stock in operation");
            return false;
        }
        return true;
    }
}
