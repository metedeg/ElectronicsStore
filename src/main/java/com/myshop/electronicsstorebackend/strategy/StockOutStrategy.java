package com.myshop.electronicsstorebackend.strategy;

// GoF Strategy Pattern: Concrete strategy for inventory stock decrease operations
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
@Component
@Slf4j
public class StockOutStrategy implements InventoryUpdateStrategy {
    @Override
    public InventoryMovement execute(Product product, Integer quantity, String reason, String reference, User user) {
        if (!validateOperation(product, quantity)) {
            throw new IllegalArgumentException("Invalid stock out operation");
        }
        Integer previousStock = product.getStock();
        Integer newStock = previousStock - quantity;
        if (newStock < 0) {
            throw new RuntimeException("Insufficient stock. Available: " + previousStock + 
                                     ", Requested: " + quantity);
        }
        product.setStock(newStock);
        InventoryMovement movement = InventoryMovement.builder()
                .product(product)
                .movementType(InventoryMovement.MovementType.STOCK_OUT)
                .quantity(quantity)
                .previousStock(previousStock)
                .newStock(newStock)
                .reason(reason)
                .reference(reference)
                .createdBy(user)
                .build();
        log.info("Stock decreased for product {}: {} -> {} (quantity: {})", 
                product.getId(), previousStock, newStock, quantity);
        return movement;
    }
    @Override
    public String getUpdateType() {
        return "STOCK_OUT";
    }
    @Override
    public boolean validateOperation(Product product, Integer quantity) {
        if (product == null) {
            log.error("Product cannot be null for stock out operation");
            return false;
        }
        if (quantity == null || quantity <= 0) {
            log.error("Quantity must be positive for stock out operation");
            return false;
        }
        if (product.getStock() < quantity) {
            log.error("Insufficient stock for stock out operation. Available: {}, Requested: {}", 
                     product.getStock(), quantity);
            return false;
        }
        return true;
    }
}
