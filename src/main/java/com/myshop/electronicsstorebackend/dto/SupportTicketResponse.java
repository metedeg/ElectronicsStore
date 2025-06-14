package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
public record SupportTicketResponse(
        Long id,
        String subject,
        String description,
        String status,
        String priority,
        String userEmail,
        LocalDateTime createdAt
) {}
