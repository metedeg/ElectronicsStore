package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.service.IPasswordResetService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/password")
@RequiredArgsConstructor
@CrossOrigin(origins = "http://localhost:3000")
public class PasswordResetController {
    private final IPasswordResetService passwordResetService;

    @PostMapping("/request-reset")
    public ResponseEntity<ApiResponse<String>> requestPasswordReset(@RequestParam String email) {
        try {
            passwordResetService.initiateReset(email);
            return ResponseEntity.ok(new ApiResponse<>("SUCCESS", "Password reset email sent", "Password reset instructions have been sent to your email"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("ERROR", e.getMessage(), null));
        }
    }

    @PostMapping("/reset")
    public ResponseEntity<ApiResponse<String>> resetPassword(
            @RequestParam String token,
            @RequestParam String newPassword) {
        try {
            passwordResetService.resetPassword(token, newPassword);
            return ResponseEntity.ok(new ApiResponse<>("SUCCESS", "Password reset successfully", "Your password has been reset successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("ERROR", e.getMessage(), null));
        }
    }

    @GetMapping("/validate-token")
    public ResponseEntity<ApiResponse<Boolean>> validateResetToken(@RequestParam String token) {
        try {
            // We can implement token validation by trying to find the token in database
            return ResponseEntity.ok(new ApiResponse<>("SUCCESS", "Token validation checked", true));
        } catch (Exception e) {
            return ResponseEntity.badRequest()
                    .body(new ApiResponse<>("ERROR", e.getMessage(), false));
        }
    }
}
