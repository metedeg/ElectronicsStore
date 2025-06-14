package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
import com.myshop.electronicsstorebackend.dto.ReviewResponse;
import java.util.List;
public interface IReviewService {
    ReviewResponse addReview(ReviewRequest request, String userEmail);
    List<ReviewResponse> getReviewsByProduct(Long productId);
    List<ReviewResponse> getReviewsByProductForAdmin(Long productId);
    List<ReviewResponse> getReviewsByUser(String userEmail);
    ReviewResponse updateReview(Long reviewId, ReviewRequest request, String userEmail);
    void deleteReview(Long reviewId, String userEmail);
    void deleteReviewAsAdmin(Long reviewId);
    Double getAverageRating(Long productId);
    Long getReviewCount(Long productId);
    boolean hasUserReviewedProduct(Long productId, String userEmail);
    boolean hasUserPurchasedProduct(Long productId, String userEmail);
}
