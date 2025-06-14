package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.EmailVerificationToken;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface EmailVerificationTokenRepository extends JpaRepository<EmailVerificationToken, Long> {
    Optional<EmailVerificationToken> findByToken(String token);
    List<EmailVerificationToken> findByUser(User user);
}
