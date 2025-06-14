package com.myshop.electronicsstorebackend.strategy;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.math.RoundingMode;
// GoF Strategy Pattern: Concrete strategy for percentage-based discount calculation
@Component
public class PercentageDiscountStrategy implements DiscountStrategy {
    private final BigDecimal discountPercentage;
    public PercentageDiscountStrategy() {
        this.discountPercentage = BigDecimal.ZERO;
    }
    public PercentageDiscountStrategy(BigDecimal discountPercentage) {
        this.discountPercentage = discountPercentage;
    }
    @Override
    public BigDecimal applyDiscount(BigDecimal originalAmount) {
        if (discountPercentage.compareTo(BigDecimal.ZERO) <= 0) {
            return originalAmount;
        }
        BigDecimal discountAmount = originalAmount
                .multiply(discountPercentage)
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return originalAmount.subtract(discountAmount);
    }
    @Override
    public String getDiscountType() {
        return "PERCENTAGE";
    }
}
