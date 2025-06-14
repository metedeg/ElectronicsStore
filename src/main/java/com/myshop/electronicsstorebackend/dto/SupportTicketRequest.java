package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record SupportTicketRequest(
        String subject,
        String description,
        String priority
) {
    public SupportTicketRequest {
        Objects.requireNonNull(subject, "Subject cannot be null");
        Objects.requireNonNull(description, "Description cannot be null");
        if (subject.isBlank()) {
            throw new IllegalArgumentException("Subject cannot be blank");
        }
        if (description.isBlank()) {
            throw new IllegalArgumentException("Description cannot be blank");
        }
        if (priority == null || priority.isBlank()) {
            priority = "MEDIUM";
        }
    }
}
