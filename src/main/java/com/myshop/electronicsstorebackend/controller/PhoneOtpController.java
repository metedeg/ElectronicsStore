package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.UserLoginResponse;
import com.myshop.electronicsstorebackend.service.IPhoneOtpService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/otp")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PhoneOtpController {
    private final IPhoneOtpService phoneOtpService;

    @PostMapping("/send")
    public ResponseEntity<ApiResponse<String>> sendOtp(@RequestParam String email) {
        try {
            phoneOtpService.sendOtpToPhone(email);
            return ResponseEntity.ok(new ApiResponse<>("SUCCESS", "OTP sent successfully", "OTP sent to your phone"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("ERROR", e.getMessage(), null));
        }
    }

    @PostMapping("/verify")
    public ResponseEntity<ApiResponse<UserLoginResponse>> verifyOtp(
            @RequestParam String email,
            @RequestParam String otp) {
        try {
            UserLoginResponse result = phoneOtpService.verifyOtpAndLogin(email, otp);
            return ResponseEntity.ok(new ApiResponse<>("SUCCESS", "OTP verified successfully", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("ERROR", e.getMessage(), null));
        }
    }

    @GetMapping("/status")
    public ResponseEntity<ApiResponse<Boolean>> checkOtpStatus(@RequestParam String email) {
        try {
            // For status check, we can implement a method to check if user has valid OTP
            return ResponseEntity.ok(new ApiResponse<>("SUCCESS", "OTP status checked", false));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("ERROR", e.getMessage(), false));
        }
    }
}
