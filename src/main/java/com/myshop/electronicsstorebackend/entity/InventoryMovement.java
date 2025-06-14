package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "inventory_movements")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class InventoryMovement {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "product_id", nullable = false)
    private Product product;
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MovementType movementType;
    @Column(nullable = false)
    private Integer quantity;
    @Column(nullable = false)
    private Integer previousStock;
    @Column(nullable = false)
    private Integer newStock;
    @Column(length = 500)
    private String reason;
    @Column(length = 100)
    private String reference; // Order ID, Return ID, etc.
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "created_by")
    private User createdBy;
    @Column(nullable = false)
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
    public enum MovementType {
        STOCK_IN,           // Stok girişi
        STOCK_OUT,          // Stok çıkışı
        SALE,               // Satış
        RETURN,             // İade
        ADJUSTMENT,         // Düzeltme
        DAMAGED,            // Hasarlı
        EXPIRED,            // Süresi dolmuş
        TRANSFER,           // Transfer
        INITIAL_STOCK       // İlk stok
    }
}
