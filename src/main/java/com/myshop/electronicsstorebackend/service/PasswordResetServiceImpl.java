package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.entity.PasswordResetToken;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.repository.PasswordResetTokenRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.UUID;
@Service
@RequiredArgsConstructor
public class PasswordResetServiceImpl implements IPasswordResetService {
    private final PasswordResetTokenRepository tokenRepo;
    private final UserRepository userRepo;
    private final BCryptPasswordEncoder passwordEncoder;
    private final MailService mailService;
    @Override
    public void initiateReset(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        String token = UUID.randomUUID().toString();
        PasswordResetToken resetToken = PasswordResetToken.builder()
                .user(user)
                .token(token)
                .expiryDate(LocalDateTime.now().plusMinutes(15))
                .used(false)
                .build();
        tokenRepo.save(resetToken);
        // Send password reset email
        try {
            mailService.sendPasswordResetEmail(user.getEmail(), token);
            System.out.println("✅ Password reset email sent to: " + email);
        } catch (Exception e) {
            System.err.println("❌ Failed to send password reset email to: " + email + " - " + e.getMessage());
            throw new RuntimeException("Failed to send password reset email", e);
        }
        System.out.println("🔑 Password reset token created for: " + email);
        System.out.println("🎫 Token: " + token);
        System.out.println("⏰ Expires at: " + resetToken.getExpiryDate());
    }
    @Override
    public void resetPassword(String token, String newPassword) {
        PasswordResetToken resetToken = tokenRepo.findByTokenAndUsedFalse(token)
                .orElseThrow(() -> new RuntimeException("Invalid or used token"));
        if (resetToken.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Token expired");
        }
        User user = resetToken.getUser();
        user.setPasswordHash(passwordEncoder.encode(newPassword));
        userRepo.save(user);
        resetToken.setUsed(true);
        tokenRepo.save(resetToken);
        System.out.println("✅ Password reset successfully for user: " + user.getEmail());
    }
}
