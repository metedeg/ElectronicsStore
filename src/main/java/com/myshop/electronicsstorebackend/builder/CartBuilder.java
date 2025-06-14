package com.myshop.electronicsstorebackend.builder;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.CartItem;
import com.myshop.electronicsstorebackend.entity.User;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
// GoF Builder Pattern: Constructs complex Cart objects step by step
public class CartBuilder {
    private User user;
    private List<CartItem> cartItems = new ArrayList<>();
    private BigDecimal totalAmount = BigDecimal.ZERO;
    private Integer totalItems = 0;
    private Boolean isActive = true;
    public CartBuilder withUser(User user) {
        this.user = user;
        return this;
    }
    public CartBuilder withCartItems(List<CartItem> cartItems) {
        this.cartItems = cartItems != null ? new ArrayList<>(cartItems) : new ArrayList<>();
        return this;
    }
    public CartBuilder addItem(CartItem item) {
        this.cartItems.add(item);
        return this;
    }
    public CartBuilder withTotalAmount(BigDecimal totalAmount) {
        this.totalAmount = totalAmount;
        return this;
    }
    public CartBuilder withTotalItems(Integer totalItems) {
        this.totalItems = totalItems;
        return this;
    }
    public CartBuilder withIsActive(Boolean isActive) {
        this.isActive = isActive;
        return this;
    }
    public CartBuilder calculateTotals() {
        this.totalItems = cartItems.stream()
                .mapToInt(CartItem::getQuantity)
                .sum();
        this.totalAmount = cartItems.stream()
                .map(item -> BigDecimal.valueOf(item.getPrice()).multiply(BigDecimal.valueOf(item.getQuantity())))
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        return this;
    }
    public Cart build() {
        Cart cart = Cart.builder()
                .user(user)
                .cartItems(cartItems)
                .totalAmount(totalAmount)
                .totalItems(totalItems)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .isActive(isActive)
                .build();
        cartItems.forEach(item -> item.setCart(cart));
        return cart;
    }
    public static CartBuilder newCart() {
        return new CartBuilder();
    }
}
