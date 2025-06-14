package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.TokenRefreshRequest;
import com.myshop.electronicsstorebackend.dto.UserLoginRequest;
import com.myshop.electronicsstorebackend.dto.UserLoginResponse;
import com.myshop.electronicsstorebackend.dto.UserRegisterRequest;
import com.myshop.electronicsstorebackend.dto.UserResponse;
import com.myshop.electronicsstorebackend.service.EmailVerificationService;
import com.myshop.electronicsstorebackend.service.IUserService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {
    private final IUserService userService;
    private final EmailVerificationService emailVerificationService;
    @PostMapping("/signup")
    public ResponseEntity<ApiResponse<UserResponse>> register(@RequestBody UserRegisterRequest request) {
        UserResponse user = userService.registerUser(request);
        String verificationLink = emailVerificationService.createVerificationLink(user.email());
        System.out.println("Verification link: " + verificationLink);
        return ResponseUtil.created("User registered successfully. Please check your email for verification.", user);
    }
    @PostMapping("/signup-admin")
    public ResponseEntity<ApiResponse<UserResponse>> registerAdmin(@RequestBody UserRegisterRequest request) {
        UserResponse user = userService.registerAdmin(request);
        return ResponseUtil.created("Admin registered successfully", user);
    }
    @GetMapping("/verify-email")
    public ResponseEntity<ApiResponse<String>> verifyEmail(@RequestParam String token) {
        System.out.println("🌐 AuthController.verifyEmail called with token: " + token);
        if (token == null || token.trim().isEmpty()) {
            System.out.println("❌ Empty token provided");
            return ResponseUtil.badRequest("Token is required");
        }
        try {
            boolean isVerified = emailVerificationService.verifyToken(token.trim());
            System.out.println("📊 Verification result: " + isVerified);
            if (isVerified) {
                System.out.println("✅ Sending SUCCESS response");
                return ResponseUtil.success("Email verified successfully", "Email verified successfully");
            } else {
                System.out.println("❌ Verification failed - returning error response");
                return ResponseUtil.badRequest("Invalid or expired verification token");
            }
        } catch (Exception e) {
            System.out.println("💥 Exception in verifyEmail: " + e.getMessage());
            e.printStackTrace();
            return ResponseUtil.error("An error occurred during email verification");
        }
    }
    @PostMapping("/resend-verification")
    public ResponseEntity<ApiResponse<String>> resendVerificationEmail(@RequestBody java.util.Map<String, String> request) {
        String email = request.get("email");
        if (email == null || email.trim().isEmpty()) {
            throw new IllegalArgumentException("Email is required");
        }
        try {
            String verificationLink = emailVerificationService.createVerificationLink(email.trim());
            System.out.println("Resend verification link: " + verificationLink);
            return ResponseUtil.success("Verification email sent successfully", "Please check your email for verification instructions");
        } catch (Exception e) {
            throw new RuntimeException("Failed to send verification email: " + e.getMessage());
        }
    }
    @PostMapping("/login")
    public ResponseEntity<ApiResponse<UserLoginResponse>> login(@RequestBody UserLoginRequest request) {
        UserLoginResponse response = userService.loginUser(request);
        return ResponseUtil.success("Login successful", response);
    }
    @PostMapping("/refresh")
    public ResponseEntity<ApiResponse<String>> refresh(@RequestBody TokenRefreshRequest request) {
        String newAccessToken = userService.generateNewAccessToken(request.refreshToken());
        return ResponseUtil.success("Token refreshed successfully", newAccessToken);
    }
    @PostMapping("/logout")
    public ResponseEntity<ApiResponse<String>> logout(@RequestHeader("Authorization") String authorizationHeader) {
        if (authorizationHeader == null || !authorizationHeader.startsWith("Bearer ")) {
            throw new IllegalArgumentException("No token provided");
        }
        String token = authorizationHeader.substring(7);
        userService.logout(token);
        return ResponseUtil.success("Logout successful", "Logout successful");
    }
    @GetMapping("/me")
    public ResponseEntity<ApiResponse<UserResponse>> getCurrentUser(Principal principal) {
        UserResponse user = userService.getUserByEmail(principal.getName());
        return ResponseUtil.success("User retrieved successfully", user);
    }
    @GetMapping("/test")
    public ResponseEntity<ApiResponse<String>> testAuth(Principal principal) {
        try {
            String email = principal.getName();
            return ResponseUtil.success("Authentication successful for: " + email, email);
        } catch (Exception e) {
            return ResponseUtil.error("Authentication failed: " + e.getMessage());
        }
    }
}
