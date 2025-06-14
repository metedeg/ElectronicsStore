package com.myshop.electronicsstorebackend.strategy;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
// GoF Strategy Pattern: Concrete strategy for no discount application
@Component
public class NoDiscountStrategy implements DiscountStrategy {
    @Override
    public BigDecimal applyDiscount(BigDecimal originalAmount) {
        return originalAmount;
    }
    @Override
    public String getDiscountType() {
        return "NO_DISCOUNT";
    }
}
