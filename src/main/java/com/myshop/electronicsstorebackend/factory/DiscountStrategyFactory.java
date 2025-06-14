package com.myshop.electronicsstorebackend.factory;
import com.myshop.electronicsstorebackend.entity.Coupon;
import com.myshop.electronicsstorebackend.repository.CouponRepository;
import com.myshop.electronicsstorebackend.strategy.DiscountStrategy;
import com.myshop.electronicsstorebackend.strategy.NoDiscountStrategy;
import com.myshop.electronicsstorebackend.strategy.PercentageDiscountStrategy;
import com.myshop.electronicsstorebackend.strategy.FixedAmountDiscountStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.util.Optional;
// GoF Factory Pattern: Creates appropriate discount strategy based on coupon type
@Component
@RequiredArgsConstructor
public class DiscountStrategyFactory {
    private final CouponRepository couponRepository;
    private final NoDiscountStrategy noDiscountStrategy;
    public DiscountStrategy createDiscountStrategy(String couponCode) {
        if (couponCode == null || couponCode.isBlank()) {
            return noDiscountStrategy;
        }
        Optional<Coupon> couponOpt = couponRepository.findByCodeAndActiveTrue(couponCode);
        if (couponOpt.isEmpty()) {
            return noDiscountStrategy;
        }
        Coupon coupon = couponOpt.get();
        if (coupon.getDiscountPercentage() != null && coupon.getDiscountPercentage() > 0) {
            return new PercentageDiscountStrategy(BigDecimal.valueOf(coupon.getDiscountPercentage()));
        }
        if (coupon.getDiscountAmount() != null && coupon.getDiscountAmount().compareTo(BigDecimal.ZERO) > 0) {
            return new FixedAmountDiscountStrategy(coupon.getDiscountAmount());
        }
        return noDiscountStrategy;
    }
}
