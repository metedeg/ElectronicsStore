package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record UserLoginRequest(
        String email,
        String password
) {
    public UserLoginRequest {
        Objects.requireNonNull(email, "Email cannot be null");
        Objects.requireNonNull(password, "Password cannot be null");
        if (email.isBlank()) {
            throw new IllegalArgumentException("Email cannot be blank");
        }
        if (password.isBlank()) {
            throw new IllegalArgumentException("Password cannot be blank");
        }
    }
}
