package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.CartItemResponse;
import com.myshop.electronicsstorebackend.dto.CartResponse;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.CartItem;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.service.IProductImageService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
@Component
@RequiredArgsConstructor
public class CartMapper {
    private final IProductImageService productImageService;
    public CartItem toCartItem(Product product, Integer quantity, Cart cart) {
        return CartItem.builder()
                .product(product)
                .quantity(quantity)
                .price(product.getPrice().doubleValue())
                .cart(cart)
                .build();
    }
    public CartItemResponse toCartItemResponse(CartItem cartItem) {
        Product product = cartItem.getProduct();
        String imageUrl = null;
        try {
            imageUrl = productImageService.getPrimaryImageByProductId(product.getId()).imageUrl();
        } catch (Exception e) {
            imageUrl = null;
        }
        BigDecimal itemTotal = BigDecimal.valueOf(cartItem.getPrice())
                .multiply(BigDecimal.valueOf(cartItem.getQuantity()));
        Long cartItemId = cartItem.getId() != null ? cartItem.getId() : 0L;
        return new CartItemResponse(
                cartItemId,
                product.getId(),
                product.getName(),
                imageUrl,
                product.getPrice(),
                cartItem.getQuantity(),
                itemTotal,
                product.getStock() > 0
        );
    }
    public List<CartItemResponse> toCartItemResponseList(List<CartItem> cartItems) {
        return cartItems.stream()
                .map(this::toCartItemResponse)
                .collect(Collectors.toList());
    }
    public CartResponse toCartResponse(Cart cart) {
        List<CartItemResponse> cartItemResponses = toCartItemResponseList(cart.getCartItems());
        return new CartResponse(
                cart.getId(),
                cart.getUser().getId(),
                cart.getUser().getEmail(),
                cartItemResponses,
                cart.getTotalAmount(),
                cart.getTotalItems(),
                cart.getCreatedAt(),
                cart.getUpdatedAt(),
                cart.getCartItems().isEmpty()
        );
    }
    public Cart createEmptyCart(User user) {
        return Cart.builder()
                .user(user)
                .totalAmount(BigDecimal.ZERO)
                .totalItems(0)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .isActive(true)
                .build();
    }
}
