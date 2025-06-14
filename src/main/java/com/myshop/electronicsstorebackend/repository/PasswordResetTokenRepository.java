package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.PasswordResetToken;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    Optional<PasswordResetToken> findByTokenAndUsedFalse(String token);
    List<PasswordResetToken> findByUser(User user);
}
