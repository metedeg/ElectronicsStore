package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Coupon;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Repository
public interface CouponRepository extends JpaRepository<Coupon, Long> {
    Optional<Coupon> findByCodeAndActiveTrue(String code);
    Optional<Coupon> findByCode(String code);
    boolean existsByCode(String code);
    List<Coupon> findByActiveTrue();
    List<Coupon> findByExpiryDateBefore(LocalDateTime dateTime);
    List<Coupon> findByActiveTrueAndExpiryDateAfter(LocalDateTime dateTime);
}
