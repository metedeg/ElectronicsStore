package com.myshop.electronicsstorebackend.observer;
import com.myshop.electronicsstorebackend.entity.Review;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

// GoF Observer Pattern: Publishes review events to interested observers
@Component
@RequiredArgsConstructor
@Slf4j
public class ReviewEventPublisher {
    public void publishReviewAdded(Review review) {
        log.info("Review added event: User {} reviewed product {} with rating {}", 
                review.getUser().getEmail(), 
                review.getProduct().getName(), 
                review.getRating());
    }
    public void publishReviewUpdated(Review review) {
        log.info("Review updated event: Review {} updated by user {}", 
                review.getId(), 
                review.getUser().getEmail());
    }
    public void publishReviewDeleted(Long reviewId, String userEmail) {
        log.info("Review deleted event: Review {} deleted by user {}", 
                reviewId, 
                userEmail);
    }
}
