package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
public record SupportTicketReplyResponse(
        Long id,
        String adminEmail,
        String message,
        LocalDateTime createdAt
) {}
