package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record UserProfileUpdateRequest(
        String firstName,
        String lastName,
        String phone
) {
    public UserProfileUpdateRequest {
        Objects.requireNonNull(firstName, "First name cannot be null");
        Objects.requireNonNull(lastName, "Last name cannot be null");
        if (firstName.isBlank()) {
            throw new IllegalArgumentException("First name cannot be blank");
        }
        if (lastName.isBlank()) {
            throw new IllegalArgumentException("Last name cannot be blank");
        }
    }
}
