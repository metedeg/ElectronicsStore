package com.myshop.electronicsstorebackend.strategy;

// GoF Strategy Pattern: Concrete strategy for updating cart item quantities
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.CartItem;
import com.myshop.electronicsstorebackend.entity.Product;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.util.Optional;
@Component
@Slf4j
public class UpdateCartStrategy implements CartOperationStrategy {
    @Override
    public CartItem execute(Cart cart, Product product, Integer quantity) {
        Optional<CartItem> existingItem = cart.getCartItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst();
        if (existingItem.isEmpty()) {
            throw new RuntimeException("Product not found in cart");
        }
        CartItem cartItem = existingItem.get();
        if (quantity <= 0) {
            cart.removeCartItem(cartItem);
            log.info("Removed item from cart for product {}", product.getId());
            return null;
        } else {
            if (quantity > product.getStock()) {
                throw new RuntimeException("Insufficient stock. Available: " + product.getStock() + 
                                         ", Requested: " + quantity);
            }
            cartItem.setQuantity(quantity);
            cart.updateTotals();
            log.info("Updated cart item quantity for product {}: {}", product.getId(), quantity);
            return cartItem;
        }
    }
    @Override
    public String getOperationType() {
        return "UPDATE";
    }
}
