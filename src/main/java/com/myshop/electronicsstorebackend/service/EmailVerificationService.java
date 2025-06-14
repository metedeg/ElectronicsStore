package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.entity.EmailVerificationToken;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.repository.EmailVerificationTokenRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
@Service
@RequiredArgsConstructor
public class EmailVerificationService {
    private final EmailVerificationTokenRepository tokenRepository;
    private final UserRepository userRepository;
    private final MailService mailService;
    public EmailVerificationToken createToken(User user) {
        EmailVerificationToken token = EmailVerificationToken.builder()
                .token(UUID.randomUUID().toString())
                .expiryDate(LocalDateTime.now().plusDays(1))
                .user(user)
                .build();
        mailService.sendVerificationEmail(user.getEmail(), token.getToken());
        return tokenRepository.save(token);
    }
    @Transactional
    public String createVerificationLink(String userEmail) {
        System.out.println("🔗 Creating verification link for email: " + userEmail);
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<EmailVerificationToken> existingTokens = tokenRepository.findByUser(user);
        if (!existingTokens.isEmpty()) {
            System.out.println("🗑️ Deleting " + existingTokens.size() + " existing tokens for user: " + userEmail);
            tokenRepository.deleteAll(existingTokens);
        }
        EmailVerificationToken token = EmailVerificationToken.builder()
                .token(UUID.randomUUID().toString())
                .expiryDate(LocalDateTime.now().plusDays(1))
                .user(user)
                .build();
        System.out.println("💾 Saving new token: " + token.getToken() + " for user: " + userEmail);
        EmailVerificationToken savedToken = tokenRepository.save(token);
        System.out.println("✅ Token saved successfully with ID: " + savedToken.getTokenId());
        String verificationLink = "http://localhost:3000/auth/verify-email?token=" + savedToken.getToken();
        System.out.println("📧 Sending verification email with link: " + verificationLink);
        mailService.sendVerificationEmail(user.getEmail(), savedToken.getToken());
        return verificationLink;
    }
    @Transactional
    public boolean verifyToken(String token) {
        System.out.println("🔍 EmailVerificationService.verifyToken called with token: " + token);
        try {
            Optional<EmailVerificationToken> opt = tokenRepository.findByToken(token);
            if (opt.isEmpty()) {
                System.out.println("❌ Token not found in database: " + token);
                return false;
            }
            EmailVerificationToken emailToken = opt.get();
            System.out.println("✅ Token found for user: " + emailToken.getUser().getEmail());
            if (emailToken.getExpiryDate().isBefore(LocalDateTime.now())) {
                System.out.println("❌ Token expired. Expiry: " + emailToken.getExpiryDate() + ", Now: " + LocalDateTime.now());
                tokenRepository.delete(emailToken);
                return false;
            }
            User user = emailToken.getUser();
            System.out.println("🔄 Updating user enabled status: " + user.getEmail());
            if (user.getEnabled()) {
                System.out.println("ℹ️ User already enabled, cleaning up token: " + user.getEmail());
                tokenRepository.delete(emailToken);
                return true;
            }
            user.setEnabled(true);
            userRepository.save(user);
            System.out.println("✅ User enabled status updated successfully");
            tokenRepository.delete(emailToken);
            System.out.println("🗑️ Token deleted from database");
            System.out.println("🎉 Email verification completed successfully for: " + user.getEmail());
            return true;
        } catch (Exception e) {
            System.out.println("💥 Exception in verifyToken: " + e.getMessage());
            e.printStackTrace();
            return false;
        }
    }
}
