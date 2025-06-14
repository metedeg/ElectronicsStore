package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "stock_alerts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StockAlert {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    @Column(nullable = false)
    private Integer threshold;
    @Column(nullable = false)
    private Integer currentStock;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    @Builder.Default
    private AlertStatus status = AlertStatus.ACTIVE;
    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    @Column
    private LocalDateTime resolvedAt;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "resolved_by")
    private User resolvedBy;
    @Column(length = 500)
    private String notes;
    public enum AlertStatus {
        ACTIVE,     // Aktif uyarı
        RESOLVED,   // Çözülmüş
        IGNORED     // Göz ardı edilmiş
    }
    public void resolve(User user, String notes) {
        this.status = AlertStatus.RESOLVED;
        this.resolvedAt = LocalDateTime.now();
        this.resolvedBy = user;
        this.notes = notes;
    }
    public void ignore(User user, String notes) {
        this.status = AlertStatus.IGNORED;
        this.resolvedAt = LocalDateTime.now();
        this.resolvedBy = user;
        this.notes = notes;
    }
}
