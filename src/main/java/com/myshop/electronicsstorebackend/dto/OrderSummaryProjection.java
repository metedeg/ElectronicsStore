package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.time.LocalDateTime;
public interface OrderSummaryProjection {
    Long getId();
    LocalDateTime getOrderDate();
    String getStatus();
    BigDecimal getTotalAmount();
    String getUserEmail();
    String getUserFullName();
}
