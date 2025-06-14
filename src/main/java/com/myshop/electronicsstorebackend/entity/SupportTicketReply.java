package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "support_ticket_replies")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupportTicketReply {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    @JoinColumn(name = "ticket_id", nullable = false)
    private SupportTicket ticket;
    @ManyToOne
    @JoinColumn(name = "admin_id", nullable = false)
    private User admin;
    @Column(columnDefinition = "TEXT")
    private String message;
    private LocalDateTime createdAt;
}
