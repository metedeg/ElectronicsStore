package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
import com.myshop.electronicsstorebackend.dto.ReviewResponse;
import com.myshop.electronicsstorebackend.service.IReviewService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
@RestController
@RequestMapping("/api/reviews")
@RequiredArgsConstructor
public class ReviewController {
    private final IReviewService reviewService;
    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<ReviewResponse>> addReview(
            @RequestBody ReviewRequest request, 
            Principal principal) {
        ReviewResponse review = reviewService.addReview(request, principal.getName());
        return ResponseUtil.created("Review added successfully", review);
    }
    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getReviewsByProduct(
            @PathVariable Long productId,
            Principal principal) {
        List<ReviewResponse> reviews;
        if (principal != null) {
            boolean isAdmin = SecurityContextHolder.getContext().getAuthentication()
                    .getAuthorities().stream()
                    .anyMatch(auth -> auth.getAuthority().equals("ROLE_ADMIN"));
            if (isAdmin) {
                reviews = reviewService.getReviewsByProductForAdmin(productId);
            } else {
                reviews = reviewService.getReviewsByProduct(productId);
            }
        } else {
            reviews = reviewService.getReviewsByProduct(productId);
        }
        return ResponseUtil.success("Reviews retrieved successfully", reviews);
    }
    @GetMapping("/my-reviews")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<List<ReviewResponse>>> getMyReviews(Principal principal) {
        List<ReviewResponse> reviews = reviewService.getReviewsByUser(principal.getName());
        return ResponseUtil.success("Your reviews retrieved successfully", reviews);
    }
    @PutMapping("/{reviewId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<ReviewResponse>> updateReview(
            @PathVariable Long reviewId,
            @RequestBody ReviewRequest request,
            Principal principal) {
        ReviewResponse review = reviewService.updateReview(reviewId, request, principal.getName());
        return ResponseUtil.success("Review updated successfully", review);
    }
    @DeleteMapping("/{reviewId}")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<String>> deleteReview(
            @PathVariable Long reviewId,
            Principal principal) {
        reviewService.deleteReview(reviewId, principal.getName());
        return ResponseUtil.success("Review deleted successfully");
    }
    @GetMapping("/product/{productId}/average-rating")
    public ResponseEntity<ApiResponse<Double>> getAverageRating(@PathVariable Long productId) {
        Double averageRating = reviewService.getAverageRating(productId);
        return ResponseUtil.success("Average rating retrieved successfully", averageRating);
    }
    @GetMapping("/product/{productId}/count")
    public ResponseEntity<ApiResponse<Long>> getReviewCount(@PathVariable Long productId) {
        Long count = reviewService.getReviewCount(productId);
        return ResponseUtil.success("Review count retrieved successfully", count);
    }
    @GetMapping("/product/{productId}/has-reviewed")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Boolean>> hasUserReviewedProduct(
            @PathVariable Long productId,
            Principal principal) {
        Boolean hasReviewed = reviewService.hasUserReviewedProduct(productId, principal.getName());
        return ResponseUtil.success("Review status checked successfully", hasReviewed);
    }
    @GetMapping("/product/{productId}/has-purchased")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<ApiResponse<Boolean>> hasUserPurchasedProduct(
            @PathVariable Long productId,
            Principal principal) {
        Boolean hasPurchased = reviewService.hasUserPurchasedProduct(productId, principal.getName());
        return ResponseUtil.success("Purchase status checked successfully", hasPurchased);
    }
    @DeleteMapping("/{reviewId}/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteReviewAsAdmin(@PathVariable Long reviewId) {
        reviewService.deleteReviewAsAdmin(reviewId);
        return ResponseUtil.success("Review deleted successfully by admin");
    }
}
