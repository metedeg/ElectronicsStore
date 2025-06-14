package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "surveys")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Survey {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id")
    private Order order;
    private Integer overallRating;
    private Integer productQuality;
    private Integer deliverySpeed;
    private Integer customerService;
    @Column(columnDefinition = "TEXT")
    private String comments;
    private LocalDateTime createdAt;
    private LocalDateTime invitationSentAt;
    @Builder.Default
    private Boolean isInvitationSent = false;
    private LocalDateTime submittedAt;
    @Builder.Default
    private Boolean isSubmitted = false;
    @Column(columnDefinition = "TEXT")
    private String invitationToken;
    public Double getAverageRating() {
        if (overallRating == null || productQuality == null || 
            deliverySpeed == null || customerService == null) {
            return null;
        }
        return (overallRating + productQuality + deliverySpeed + customerService) / 4.0;
    }
}
