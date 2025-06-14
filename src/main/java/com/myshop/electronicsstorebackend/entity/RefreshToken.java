package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;
import java.time.LocalDateTime;
@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RefreshToken {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String token;
    @Builder.Default
    private Boolean revoked = false;
    @Column(name = "expiry_date")
    private Instant expiryDate;
    @Column(name = "created_at")
    private Instant createdAt;
    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;
    @PrePersist
    public void prePersist() {
        this.createdAt = Instant.now();
    }
    public Boolean getRevoked() {
        return revoked;
    }
}
