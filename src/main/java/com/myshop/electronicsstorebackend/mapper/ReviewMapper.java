package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
import com.myshop.electronicsstorebackend.dto.ReviewResponse;
import com.myshop.electronicsstorebackend.entity.Review;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.entity.Product;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
@Component
public class ReviewMapper {
    public Review toEntity(ReviewRequest request, User user, Product product) {
        return Review.builder()
                .product(product)
                .user(user)
                .rating(request.rating())
                .comment(request.comment())
                .createdAt(LocalDateTime.now())
                .build();
    }
    public ReviewResponse toResponse(Review review) {
        return new ReviewResponse(
                review.getId(),
                maskUserName(review.getUser().getFirstName(), review.getUser().getLastName()),
                maskEmail(review.getUser().getEmail()),
                review.getProduct().getId(),
                review.getProduct().getName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
    public ReviewResponse toResponseForAdmin(Review review) {
        return new ReviewResponse(
                review.getId(),
                review.getUser().getFirstName() + " " + review.getUser().getLastName(),
                review.getUser().getEmail(),
                review.getProduct().getId(),
                review.getProduct().getName(),
                review.getRating(),
                review.getComment(),
                review.getCreatedAt()
        );
    }
    public List<ReviewResponse> toResponseList(List<Review> reviews) {
        return reviews.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
    public List<ReviewResponse> toResponseListForAdmin(List<Review> reviews) {
        return reviews.stream()
                .map(this::toResponseForAdmin)
                .collect(Collectors.toList());
    }
    private String maskUserName(String firstName, String lastName) {
        if (firstName == null || firstName.isEmpty()) {
            return "Anonymous User";
        }
        String maskedFirstName = firstName.length() > 2 
            ? firstName.substring(0, 2) + "***" 
            : firstName.charAt(0) + "***";
        String maskedLastName = lastName != null && lastName.length() > 2
            ? lastName.substring(0, 2) + "***"
            : lastName != null && !lastName.isEmpty() 
                ? lastName.charAt(0) + "***"
                : "";
        return maskedFirstName + (maskedLastName.isEmpty() ? "" : " " + maskedLastName);
    }
    private String maskEmail(String email) {
        if (email == null || email.isEmpty()) {
            return "***@***.***";
        }
        int atIndex = email.indexOf('@');
        if (atIndex <= 0) {
            return "***@***.***";
        }
        String localPart = email.substring(0, atIndex);
        String domainPart = email.substring(atIndex);
        String maskedLocal = localPart.length() > 2 
            ? localPart.substring(0, 2) + "***" 
            : localPart.charAt(0) + "***";
        return maskedLocal + "@***.***";
    }
}
