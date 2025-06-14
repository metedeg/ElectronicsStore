package com.myshop.electronicsstorebackend.strategy;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
// GoF Strategy Pattern: Defines algorithm family for inventory update operations
public interface InventoryUpdateStrategy {
    InventoryMovement execute(Product product, Integer quantity, String reason, String reference, User user);
    String getUpdateType();
    boolean validateOperation(Product product, Integer quantity);
}
