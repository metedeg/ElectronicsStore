package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
public record UserResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        Boolean enabled,
        String roleName,
        LocalDateTime createdAt
) {}
