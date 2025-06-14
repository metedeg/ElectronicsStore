package com.myshop.electronicsstorebackend.strategy;

// GoF Strategy Pattern: Concrete strategy for purchase-based review validation
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import com.myshop.electronicsstorebackend.repository.OrderItemRepository;
import com.myshop.electronicsstorebackend.repository.OrderRepository;
import com.myshop.electronicsstorebackend.repository.ReviewRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Primary;
import org.springframework.stereotype.Component;

@Component
@Primary
@RequiredArgsConstructor
public class PurchaseBasedReviewValidationStrategy implements ReviewValidationStrategy {
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    private final OrderItemRepository orderItemRepository;
    private final OrderRepository orderRepository;

    @Override
    public void validate(ReviewRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (reviewRepository.existsByProductIdAndUserId(request.productId(), user.getId())) {
            throw new IllegalStateException("You have already reviewed this product");
        }
        boolean hasPurchasedProduct = orderItemRepository.existsByProductIdAndUserIdAndOrderStatus(
                request.productId(), 
                user.getId(), 
                OrderStatus.DELIVERED
        );
        if (!hasPurchasedProduct) {
            throw new IllegalStateException("You can only review products that you have purchased and received");
        }
        if (request.comment() != null && request.comment().trim().isEmpty()) {
            throw new IllegalArgumentException("Review comment cannot be empty");
        }
        if (request.rating() < 1 || request.rating() > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }
    }
}
