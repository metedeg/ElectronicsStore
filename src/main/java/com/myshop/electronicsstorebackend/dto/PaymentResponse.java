package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
public record PaymentResponse(
        Long id,
        BigDecimal amount,
        String method,
        String status,
        String transactionId,
        String paymentDate
) {}
