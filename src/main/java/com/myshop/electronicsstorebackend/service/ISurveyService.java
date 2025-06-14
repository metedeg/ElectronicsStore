package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.SurveyRequest;
import com.myshop.electronicsstorebackend.dto.SurveyResponse;
import java.util.List;
public interface ISurveyService {
    SurveyResponse submitSurvey(String userEmail, Long orderId, SurveyRequest request);
    SurveyResponse getUserSurvey(String userEmail);
    List<SurveyResponse> getAllSurveys();
    boolean hasUserSubmittedSurvey(String userEmail, Long orderId);
    
    // New methods for survey invitation system
    void sendSurveyInvitation(Long orderId);
    boolean hasSurveyInvitationBeenSent(Long orderId);
    SurveyResponse getSurveyByToken(String token);
}
