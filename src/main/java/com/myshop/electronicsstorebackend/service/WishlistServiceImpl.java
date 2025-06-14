package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.WishlistRequest;
import com.myshop.electronicsstorebackend.dto.WishlistResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.entity.Wishlist;
import com.myshop.electronicsstorebackend.mapper.WishlistMapper;
import com.myshop.electronicsstorebackend.repository.ProductRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import com.myshop.electronicsstorebackend.repository.WishlistRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
@Service
@RequiredArgsConstructor
public class WishlistServiceImpl implements IWishlistService {
    private final WishlistRepository wishlistRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final WishlistMapper wishlistMapper;
    @Override
    @Transactional
    public WishlistResponse addToWishlist(WishlistRequest request, String userEmail) {
        User user = findUserByEmail(userEmail);
        Product product = findProductById(request.productId());
        if (isProductInWishlist(request.productId(), userEmail)) {
            throw new IllegalStateException("Product is already in your wishlist");
        }
        Wishlist wishlist = Wishlist.builder()
                .user(user)
                .product(product)
                .addedAt(LocalDateTime.now())
                .build();
        Wishlist savedWishlist = wishlistRepository.save(wishlist);
        return wishlistMapper.toWishlistResponse(savedWishlist);
    }
    @Override
    @Transactional
    public void removeFromWishlist(Long productId, String userEmail) {
        User user = findUserByEmail(userEmail);
        Product product = findProductById(productId);
        wishlistRepository.deleteByUserAndProduct(user, product);
    }
    @Override
    public List<WishlistResponse> getUserWishlist(String userEmail) {
        User user = findUserByEmail(userEmail);
        List<Wishlist> wishlists = wishlistRepository.findByUser(user);
        return wishlistMapper.toWishlistResponseList(wishlists);
    }
    @Override
    @Transactional
    public void clearWishlist(String userEmail) {
        User user = findUserByEmail(userEmail);
        wishlistRepository.deleteByUser(user);
    }
    @Override
    public boolean isProductInWishlist(Long productId, String userEmail) {
        User user = findUserByEmail(userEmail);
        Product product = findProductById(productId);
        return wishlistRepository.findByUserAndProduct(user, product).isPresent();
    }
    @Override
    public Long getWishlistItemCount(String userEmail) {
        User user = findUserByEmail(userEmail);
        return wishlistRepository.countByUser(user);
    }
    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    private Product findProductById(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }
}
