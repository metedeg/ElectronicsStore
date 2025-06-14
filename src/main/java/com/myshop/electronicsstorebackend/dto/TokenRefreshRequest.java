package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record TokenRefreshRequest(String refreshToken) {
    public TokenRefreshRequest {
        Objects.requireNonNull(refreshToken, "Refresh token cannot be null");
        if (refreshToken.isBlank()) {
            throw new IllegalArgumentException("Refresh token cannot be blank");
        }
    }
}
