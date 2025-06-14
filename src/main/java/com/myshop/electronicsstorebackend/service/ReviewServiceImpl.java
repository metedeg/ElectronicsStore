package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
import com.myshop.electronicsstorebackend.dto.ReviewResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.Review;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import com.myshop.electronicsstorebackend.mapper.ReviewMapper;
import com.myshop.electronicsstorebackend.observer.ReviewEventPublisher;
import com.myshop.electronicsstorebackend.repository.OrderItemRepository;
import com.myshop.electronicsstorebackend.repository.ProductRepository;
import com.myshop.electronicsstorebackend.repository.ReviewRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import com.myshop.electronicsstorebackend.strategy.ReviewValidationStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements IReviewService {
    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final OrderItemRepository orderItemRepository;
    private final ReviewMapper reviewMapper;
    private final ReviewValidationStrategy validationStrategy;
    private final ReviewEventPublisher eventPublisher;
    @Override
    @Transactional
    public ReviewResponse addReview(ReviewRequest request, String userEmail) {
        validationStrategy.validate(request, userEmail);
        User user = findUserByEmail(userEmail);
        Product product = findProductById(request.productId());
        Review review = reviewMapper.toEntity(request, user, product);
        Review savedReview = reviewRepository.save(review);
        eventPublisher.publishReviewAdded(savedReview);
        return reviewMapper.toResponse(savedReview);
    }
    @Override
    public List<ReviewResponse> getReviewsByProduct(Long productId) {
        List<Review> reviews = reviewRepository.findByProductId(productId);
        return reviewMapper.toResponseList(reviews);
    }
    public List<ReviewResponse> getReviewsByProductForAdmin(Long productId) {
        List<Review> reviews = reviewRepository.findByProductId(productId);
        return reviewMapper.toResponseListForAdmin(reviews);
    }
    @Override
    public List<ReviewResponse> getReviewsByUser(String userEmail) {
        User user = findUserByEmail(userEmail);
        List<Review> reviews = reviewRepository.findByUserId(user.getId());
        return reviewMapper.toResponseList(reviews);
    }
    @Override
    @Transactional
    public ReviewResponse updateReview(Long reviewId, ReviewRequest request, String userEmail) {
        Review review = findReviewById(reviewId);
        User user = findUserByEmail(userEmail);
        validateReviewOwnership(review, user);
        review.setRating(request.rating());
        review.setComment(request.comment());
        Review updatedReview = reviewRepository.save(review);
        eventPublisher.publishReviewUpdated(updatedReview);
        return reviewMapper.toResponse(updatedReview);
    }
    @Override
    @Transactional
    public void deleteReview(Long reviewId, String userEmail) {
        Review review = findReviewById(reviewId);
        User user = findUserByEmail(userEmail);
        validateReviewOwnership(review, user);
        reviewRepository.delete(review);
        eventPublisher.publishReviewDeleted(reviewId, userEmail);
    }
    @Override
    @Transactional
    public void deleteReviewAsAdmin(Long reviewId) {
        Review review = findReviewById(reviewId);
        reviewRepository.delete(review);
        eventPublisher.publishReviewDeleted(reviewId, "ADMIN");
    }
    @Override
    public Double getAverageRating(Long productId) {
        List<Review> reviews = reviewRepository.findByProductId(productId);
        return reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
    }
    @Override
    public Long getReviewCount(Long productId) {
        return reviewRepository.countByProductId(productId);
    }
    @Override
    public boolean hasUserReviewedProduct(Long productId, String userEmail) {
        User user = findUserByEmail(userEmail);
        return reviewRepository.existsByProductIdAndUserId(productId, user.getId());
    }
    @Override
    public boolean hasUserPurchasedProduct(Long productId, String userEmail) {
        User user = findUserByEmail(userEmail);
        return orderItemRepository.existsByProductIdAndUserIdAndOrderStatus(
                productId, 
                user.getId(), 
                OrderStatus.DELIVERED
        );
    }
    private User findUserByEmail(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }
    private Product findProductById(Long productId) {
        return productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
    }
    private Review findReviewById(Long reviewId) {
        return reviewRepository.findById(reviewId)
                .orElseThrow(() -> new RuntimeException("Review not found"));
    }
    private void validateReviewOwnership(Review review, User user) {
        if (!review.getUser().getId().equals(user.getId())) {
            throw new IllegalStateException("You can only modify your own reviews");
        }
    }
}
