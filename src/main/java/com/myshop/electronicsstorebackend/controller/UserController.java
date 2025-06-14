package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.*;
import com.myshop.electronicsstorebackend.service.IUserService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {
    private final IUserService userService;
    @GetMapping("/profile/{userId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> getUserProfile(@PathVariable Long userId) {
        UserResponse user = userService.getUserProfile(userId);
        return ResponseUtil.success("User profile retrieved", user);
    }
    @PutMapping("/profile/{userId}")
    @PreAuthorize("hasRole('USER') or hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<UserResponse>> updateUserProfile(
            @PathVariable Long userId,
            @RequestBody UserProfileUpdateRequest request) {
        UserResponse user = userService.updateUserProfile(userId, request);
        return ResponseUtil.success("Profile updated successfully", user);
    }
    @PostMapping("/authenticate-otp")
    public ResponseEntity<ApiResponse<Boolean>> authenticateWithOtp(
            @RequestParam String email,
            @RequestParam String otpCode) {
        boolean isAuthenticated = userService.authenticateWithOtp(email, otpCode);
        return ResponseUtil.success("OTP authentication completed", isAuthenticated);
    }
}
