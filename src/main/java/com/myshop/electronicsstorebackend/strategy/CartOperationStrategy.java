package com.myshop.electronicsstorebackend.strategy;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.CartItem;
import com.myshop.electronicsstorebackend.entity.Product;
// GoF Strategy Pattern: Defines algorithm family for cart operations
public interface CartOperationStrategy {
    CartItem execute(Cart cart, Product product, Integer quantity);
    String getOperationType();
}
