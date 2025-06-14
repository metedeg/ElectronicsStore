package com.myshop.electronicsstorebackend.strategy;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
// GoF Strategy Pattern: Concrete strategy for fixed amount discount calculation
@Component
public class FixedAmountDiscountStrategy implements DiscountStrategy {
    private final BigDecimal discountAmount;
    public FixedAmountDiscountStrategy() {
        this.discountAmount = BigDecimal.ZERO;
    }
    public FixedAmountDiscountStrategy(BigDecimal discountAmount) {
        this.discountAmount = discountAmount;
    }
    @Override
    public BigDecimal applyDiscount(BigDecimal originalAmount) {
        if (discountAmount.compareTo(BigDecimal.ZERO) <= 0) {
            return originalAmount;
        }
        BigDecimal result = originalAmount.subtract(discountAmount);
        return result.compareTo(BigDecimal.ZERO) < 0 ? BigDecimal.ZERO : result;
    }
    @Override
    public String getDiscountType() {
        return "FIXED_AMOUNT";
    }
}
