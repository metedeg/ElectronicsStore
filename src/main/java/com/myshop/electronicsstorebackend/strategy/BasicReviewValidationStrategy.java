package com.myshop.electronicsstorebackend.strategy;
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
import com.myshop.electronicsstorebackend.repository.ReviewRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
// GoF Strategy Pattern: Concrete strategy for basic review validation rules
@Component
@RequiredArgsConstructor
public class BasicReviewValidationStrategy implements ReviewValidationStrategy {
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;
    @Override
    public void validate(ReviewRequest request, String userEmail) {
        var user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        if (reviewRepository.existsByProductIdAndUserId(request.productId(), user.getId())) {
            throw new IllegalStateException("You have already reviewed this product");
        }
        if (request.comment() != null && request.comment().trim().isEmpty()) {
            throw new IllegalArgumentException("Review comment cannot be empty");
        }
    }
}
