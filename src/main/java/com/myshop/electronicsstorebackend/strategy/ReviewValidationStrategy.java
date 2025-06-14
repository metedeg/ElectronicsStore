package com.myshop.electronicsstorebackend.strategy;
import com.myshop.electronicsstorebackend.dto.ReviewRequest;
// GoF Strategy Pattern: Defines algorithm family for review validation rules
public interface ReviewValidationStrategy {
    void validate(ReviewRequest request, String userEmail);
}
