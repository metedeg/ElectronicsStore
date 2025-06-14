package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.UserLoginResponse;
import com.myshop.electronicsstorebackend.dto.UserResponse;
import com.myshop.electronicsstorebackend.entity.PhoneOtpCode;
import com.myshop.electronicsstorebackend.entity.RefreshToken;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.mapper.UserMapper;
import com.myshop.electronicsstorebackend.repository.PhoneOtpCodeRepository;
import com.myshop.electronicsstorebackend.repository.RefreshTokenRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PhoneOtpServiceImpl implements IPhoneOtpService {
    private final PhoneOtpCodeRepository otpRepo;
    private final UserRepository userRepo;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserMapper userMapper;
    private final JwtService jwtService;

    @Override
    public void sendOtpToPhone(String email) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        String otp = String.valueOf((int)(Math.random() * 900000) + 100000);
        
        PhoneOtpCode otpEntity = PhoneOtpCode.builder()
                .user(user)
                .otpCode(otp)
                .expiryDate(LocalDateTime.now().plusMinutes(5))
                .used(false)
                .build();
        
        otpRepo.save(otpEntity);
        
        System.out.println("📱 SMS OTP for " + user.getPhone() + " (Email: " + email + ")");
        System.out.println("🔢 OTP Code: " + otp);
        System.out.println("⏰ Valid until: " + otpEntity.getExpiryDate());
        System.out.println("─".repeat(50));
    }

    @Override
    public boolean verifyOtp(String email, String otp) {
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        PhoneOtpCode otpCode = otpRepo.findByUserAndOtpCodeAndUsedFalse(user, otp)
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP"));
        
        if (otpCode.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }
        
        otpCode.setUsed(true);
        otpRepo.save(otpCode);
        return true;
    }

    @Override
    @Transactional
    public UserLoginResponse verifyOtpAndLogin(String email, String otp) {
        // First verify the OTP
        User user = userRepo.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        PhoneOtpCode otpCode = otpRepo.findByUserAndOtpCodeAndUsedFalse(user, otp)
                .orElseThrow(() -> new RuntimeException("Invalid or expired OTP"));
        
        if (otpCode.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("OTP expired");
        }
        
        if (!user.getEnabled()) {
            throw new RuntimeException("Account not activated");
        }
        
        // Mark OTP as used
        otpCode.setUsed(true);
        otpRepo.save(otpCode);
        
        // Revoke old refresh tokens
        List<RefreshToken> oldTokens = refreshTokenRepository.findAllByUser(user);
        oldTokens.forEach(token -> token.setRevoked(true));
        refreshTokenRepository.saveAll(oldTokens);
        
        // Generate new tokens
        String accessToken = jwtService.generateToken(user);
        String refreshTokenValue = jwtService.generateRefreshToken(user);
        
        RefreshToken refreshToken = RefreshToken.builder()
                .token(refreshTokenValue)
                .user(user)
                .expiryDate(Instant.now().plusSeconds(7 * 24 * 60 * 60)) // 7 days
                .revoked(false)
                .build();
        
        refreshTokenRepository.save(refreshToken);
        
        UserResponse userResponse = userMapper.toUserResponse(user);
        
        System.out.println("✅ OTP verified and login successful for: " + email);
        
        return new UserLoginResponse(accessToken, refreshTokenValue, userResponse);
    }
}
