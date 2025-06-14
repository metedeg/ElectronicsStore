package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record PaymentRequest(
        String method
) {
    public PaymentRequest {
        Objects.requireNonNull(method, "Payment method cannot be null");
        if (method.isBlank()) {
            throw new IllegalArgumentException("Payment method cannot be blank");
        }
    }
}
