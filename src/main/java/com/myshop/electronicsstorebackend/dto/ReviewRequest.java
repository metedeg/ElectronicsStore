package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record ReviewRequest(
        Long productId,
        Integer rating,
        String comment
) {
    public ReviewRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(rating, "Rating cannot be null");
        Objects.requireNonNull(comment, "Comment cannot be null");
        if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException("Rating must be between 1 and 5");
        }
        if (comment.isBlank()) {
            throw new IllegalArgumentException("Comment cannot be blank");
        }
    }
}
