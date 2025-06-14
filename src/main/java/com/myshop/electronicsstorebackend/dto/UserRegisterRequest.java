package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record UserRegisterRequest(
        String email,
        String firstName,
        String lastName,
        String password,
        String phone
) {
    public UserRegisterRequest {
        Objects.requireNonNull(email, "Email cannot be null");
        Objects.requireNonNull(firstName, "First name cannot be null");
        Objects.requireNonNull(lastName, "Last name cannot be null");
        Objects.requireNonNull(password, "Password cannot be null");
        if (email.isBlank()) {
            throw new IllegalArgumentException("Email cannot be blank");
        }
        if (firstName.isBlank()) {
            throw new IllegalArgumentException("First name cannot be blank");
        }
        if (lastName.isBlank()) {
            throw new IllegalArgumentException("Last name cannot be blank");
        }
        if (password.isBlank()) {
            throw new IllegalArgumentException("Password cannot be blank");
        }
    }
}
