package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.SurveyRequest;
import com.myshop.electronicsstorebackend.dto.SurveyResponse;
import com.myshop.electronicsstorebackend.service.ISurveyService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
@RestController
@RequestMapping("/api/surveys")
@RequiredArgsConstructor
public class SurveyController {
    private final ISurveyService surveyService;
    @PostMapping("/submit/{orderId}")
    public ResponseEntity<ApiResponse<SurveyResponse>> submitSurvey(
            @PathVariable Long orderId,
            @RequestBody SurveyRequest request,
            Principal principal) {
        SurveyResponse response = surveyService.submitSurvey(principal.getName(), orderId, request);
        return ResponseUtil.created("Survey submitted successfully", response);
    }
    @GetMapping("/my")
    public ResponseEntity<ApiResponse<SurveyResponse>> getMySurvey(Principal principal) {
        SurveyResponse response = surveyService.getUserSurvey(principal.getName());
        return ResponseUtil.success("Survey retrieved successfully", response);
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/all")
    public ResponseEntity<ApiResponse<List<SurveyResponse>>> getAllSurveys() {
        List<SurveyResponse> surveys = surveyService.getAllSurveys();
        return ResponseUtil.success("Surveys retrieved successfully", surveys);
    }
    @GetMapping("/token/{token}")
    public ResponseEntity<ApiResponse<SurveyResponse>> getSurveyByToken(@PathVariable String token) {
        try {
            SurveyResponse response = surveyService.getSurveyByToken(token);
            return ResponseUtil.success("Survey invitation retrieved successfully", response);
        } catch (RuntimeException e) {
            return ResponseUtil.badRequest("Invalid or expired survey invitation token");
        }
    }
    @GetMapping("/status/{orderId}")
    public ResponseEntity<ApiResponse<Boolean>> checkSurveyStatus(
            @PathVariable Long orderId,
            Principal principal) {
        boolean hasSubmitted = surveyService.hasUserSubmittedSurvey(principal.getName(), orderId);
        return ResponseUtil.success("Survey status retrieved successfully", hasSubmitted);
    }
    @GetMapping("/invitation-status/{orderId}")
    public ResponseEntity<ApiResponse<Boolean>> checkInvitationStatus(@PathVariable Long orderId) {
        boolean invitationSent = surveyService.hasSurveyInvitationBeenSent(orderId);
        return ResponseUtil.success("Survey invitation status retrieved successfully", invitationSent);
    }
    @PreAuthorize("hasRole('ADMIN')")
    @PostMapping("/send-invitation/{orderId}")
    public ResponseEntity<ApiResponse<String>> sendSurveyInvitation(@PathVariable Long orderId) {
        try {
            surveyService.sendSurveyInvitation(orderId);
            return ResponseUtil.success("Survey invitation sent successfully", 
                    "Survey invitation has been sent to the customer");
        } catch (Exception e) {
            return ResponseUtil.badRequest("Failed to send survey invitation: " + e.getMessage());
        }
    }
}
