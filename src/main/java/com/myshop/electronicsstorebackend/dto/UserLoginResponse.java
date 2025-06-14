package com.myshop.electronicsstorebackend.dto;
public record UserLoginResponse(
        String accessToken,
        String refreshToken,
        UserResponse user
) {}
