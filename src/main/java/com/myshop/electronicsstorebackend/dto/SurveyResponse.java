package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;

public record SurveyResponse(
        Long id,
        Long userId,
        Long orderId,
        Integer overallRating,
        Integer productQuality,
        Integer deliverySpeed,
        Integer customerService,
        String comments,
        LocalDateTime createdAt,
        LocalDateTime invitationSentAt,
        Boolean isInvitationSent,
        LocalDateTime submittedAt,
        Boolean isSubmitted,
        String invitationToken,
        Double averageRating // Calculated average rating
) {
    // Constructor for completed surveys (backward compatibility)
    public SurveyResponse(Long id, Long userId, Integer rating, String comment, LocalDateTime createdAt) {
        this(id, userId, null, rating, rating, rating, rating, comment, createdAt, 
             null, true, createdAt, true, null, rating != null ? rating.doubleValue() : null);
    }
    
    // Constructor for survey invitations
    public static SurveyResponse forInvitation(Long id, Long userId, Long orderId, 
                                             LocalDateTime invitationSentAt, String invitationToken) {
        return new SurveyResponse(id, userId, orderId, null, null, null, null, null, invitationSentAt, 
                                invitationSentAt, true, null, false, invitationToken, null);
    }
}
