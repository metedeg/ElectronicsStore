package com.myshop.electronicsstorebackend.strategy;
import java.math.BigDecimal;
// GoF Strategy Pattern: Defines algorithm family for discount calculations
public interface DiscountStrategy {
    BigDecimal applyDiscount(BigDecimal originalAmount);
    String getDiscountType();
}
