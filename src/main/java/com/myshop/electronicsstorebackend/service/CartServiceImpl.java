package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.CartRequest;
import com.myshop.electronicsstorebackend.dto.CartResponse;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.CartItem;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.factory.CartOperationFactory;
import com.myshop.electronicsstorebackend.mapper.CartMapper;
import com.myshop.electronicsstorebackend.repository.CartRepository;
import com.myshop.electronicsstorebackend.repository.ProductRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import com.myshop.electronicsstorebackend.strategy.CartOperationStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Service
@RequiredArgsConstructor
@Slf4j
public class CartServiceImpl implements ICartService {
    private final CartRepository cartRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final CartMapper cartMapper;
    private final CartOperationFactory cartOperationFactory;
    @Override
    @Transactional
    public CartResponse getCartByUserEmail(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Cart cart = getOrCreateCart(user);
        return cartMapper.toCartResponse(cart);
    }
    @Override
    @Transactional
    public CartResponse addToCart(String userEmail, CartRequest request) {
        try {
            User user = userRepository.findByEmail(userEmail)
                    .orElseThrow(() -> new RuntimeException("User not found"));
            Product product = productRepository.findById(request.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            Cart cart = getOrCreateCart(user);
            CartOperationStrategy strategy = cartOperationFactory.createStrategy("ADD");
            strategy.execute(cart, product, request.quantity());
            Cart savedCart = cartRepository.save(cart);
            log.info("Added product {} to cart for user {}", request.productId(), userEmail);
            return cartMapper.toCartResponse(savedCart);
        } catch (Exception e) {
            log.error("Error adding product {} to cart for user {}: {}", request.productId(), userEmail, e.getMessage());
            throw new RuntimeException("Failed to add item to cart: " + e.getMessage(), e);
        }
    }
    @Override
    @Transactional
    public CartResponse updateCartItem(String userEmail, CartRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        Cart cart = cartRepository.findByUserIdAndIsActiveTrue(user.getId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));
        CartOperationStrategy strategy = cartOperationFactory.createStrategy("UPDATE");
        strategy.execute(cart, product, request.quantity());
        Cart savedCart = cartRepository.save(cart);
        log.info("Updated cart item for product {} for user {}", request.productId(), userEmail);
        return cartMapper.toCartResponse(savedCart);
    }
    @Override
    @Transactional
    public CartResponse removeFromCart(String userEmail, Long productId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Cart cart = cartRepository.findByUserIdAndIsActiveTrue(user.getId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));
        Optional<CartItem> cartItemToRemove = cart.getCartItems().stream()
                .filter(item -> item.getProduct().getId().equals(productId))
                .findFirst();
        if (cartItemToRemove.isPresent()) {
            cart.removeCartItem(cartItemToRemove.get());
            Cart savedCart = cartRepository.save(cart);
            log.info("Removed product {} from cart for user {}", productId, userEmail);
            return cartMapper.toCartResponse(savedCart);
        } else {
            throw new RuntimeException("Product not found in cart");
        }
    }
    @Override
    @Transactional
    public void clearCart(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Cart cart = cartRepository.findByUserIdAndIsActiveTrue(user.getId())
                .orElseThrow(() -> new RuntimeException("Cart not found"));
        cart.clearCart();
        cartRepository.save(cart);
        log.info("Cleared cart for user {}", userEmail);
    }
    @Override
    @Transactional
    public CartResponse mergeGuestCart(String userEmail, CartResponse guestCart) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Cart userCart = getOrCreateCart(user);
        guestCart.cartItems().forEach(guestItem -> {
            Product product = productRepository.findById(guestItem.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            CartOperationStrategy strategy = cartOperationFactory.createStrategy("ADD");
            strategy.execute(userCart, product, guestItem.quantity());
        });
        Cart savedCart = cartRepository.save(userCart);
        log.info("Merged guest cart into user cart for user {}", userEmail);
        return cartMapper.toCartResponse(savedCart);
    }
    @Override
    public Integer getCartItemCount(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Cart cart = cartRepository.findByUserIdAndIsActiveTrue(user.getId())
                .orElse(null);
        return cart != null ? cart.getTotalItems() : 0;
    }
    @Override
    @Transactional
    public void cleanupInactiveCarts() {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(30);
        List<Cart> inactiveCarts = cartRepository.findInactiveCartsOlderThan(cutoffDate);
        inactiveCarts.forEach(cart -> {
            cart.setIsActive(false);
            cartRepository.save(cart);
        });
        log.info("Cleaned up {} inactive carts", inactiveCarts.size());
    }
    private Cart getOrCreateCart(User user) {
        Optional<Cart> existingCart = cartRepository.findActiveCartByUserId(user.getId());
        if (existingCart.isPresent()) {
            return existingCart.get();
        }
        try {
            Cart newCart = cartMapper.createEmptyCart(user);
            Cart savedCart = cartRepository.save(newCart);
            log.info("Created new cart for user {}", user.getEmail());
            return savedCart;
        } catch (Exception e) {
            log.warn("Cart creation failed for user {}, looking for existing cart: {}", user.getEmail(), e.getMessage());
            return cartRepository.findActiveCartByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Unable to get or create cart for user: " + user.getEmail()));
        }
    }
    private Cart createNewCart(User user) {
        Cart newCart = cartMapper.createEmptyCart(user);
        Cart savedCart = cartRepository.save(newCart);
        log.info("Created new cart for user {}", user.getEmail());
        return savedCart;
    }
}
