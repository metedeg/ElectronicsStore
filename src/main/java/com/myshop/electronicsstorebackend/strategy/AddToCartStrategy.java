package com.myshop.electronicsstorebackend.strategy;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.CartItem;
import com.myshop.electronicsstorebackend.entity.Product;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import java.util.Optional;
// GoF Strategy Pattern: Concrete strategy for adding items to cart
@Component
@Slf4j
public class AddToCartStrategy implements CartOperationStrategy {
    @Override
    public CartItem execute(Cart cart, Product product, Integer quantity) {
        Optional<CartItem> existingItem = cart.getCartItems().stream()
                .filter(item -> item.getProduct().getId().equals(product.getId()))
                .findFirst();
        if (existingItem.isPresent()) {
            CartItem cartItem = existingItem.get();
            int newQuantity = cartItem.getQuantity() + quantity;
            if (newQuantity > product.getStock()) {
                throw new RuntimeException("Insufficient stock. Available: " + product.getStock() + 
                                         ", Requested: " + newQuantity);
            }
            cartItem.setQuantity(newQuantity);
            cart.updateTotals();
            log.info("Updated cart item quantity for product {}: {}", product.getId(), newQuantity);
            return cartItem;
        } else {
            if (quantity > product.getStock()) {
                throw new RuntimeException("Insufficient stock. Available: " + product.getStock() + 
                                         ", Requested: " + quantity);
            }
            CartItem newCartItem = CartItem.builder()
                    .cart(cart)
                    .product(product)
                    .quantity(quantity)
                    .price(product.getPrice().doubleValue())
                    .build();
            cart.addCartItem(newCartItem);
            log.info("Added new item to cart for product {}: quantity {}", product.getId(), quantity);
            return newCartItem;
        }
    }
    @Override
    public String getOperationType() {
        return "ADD";
    }
}
