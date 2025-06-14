package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.PhoneOtpCode;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface PhoneOtpCodeRepository extends JpaRepository<PhoneOtpCode, Long> {
    Optional<PhoneOtpCode> findTopByUserAndUsedFalseOrderByExpiryDateDesc(User user);
    Optional<PhoneOtpCode> findByUserAndOtpCodeAndUsedFalse(User user, String otpCode);
    List<PhoneOtpCode> findByUser(User user);
}
