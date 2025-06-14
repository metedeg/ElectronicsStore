package com.myshop.electronicsstorebackend.dto;

public record SurveyRequest(
        int overallRating,
        int productQuality,
        int deliverySpeed,
        int customerService,
        String comments // Made optional - can be null or empty
) {
    public SurveyRequest {
        // Validate all rating fields
        validateRating(overallRating, "Overall rating");
        validateRating(productQuality, "Product quality rating");
        validateRating(deliverySpeed, "Delivery speed rating");
        validateRating(customerService, "Customer service rating");
        // Comments are optional - no validation needed
    }
    
    private void validateRating(int rating, String fieldName) {
        if (rating < 1 || rating > 5) {
            throw new IllegalArgumentException(fieldName + " must be between 1 and 5");
        }
    }
    
    // Helper method to calculate average rating
    public double getAverageRating() {
        return (overallRating + productQuality + deliverySpeed + customerService) / 4.0;
    }
}
