package com.myshop.electronicsstorebackend.entity;
import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name = "coupons")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Coupon {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Schema(hidden = true)
    private Long id;
    @Column(unique = true, nullable = false)
    private String code;
    private Integer discountPercentage;
    private BigDecimal discountAmount;
    private BigDecimal minimumOrderAmount;
    private Integer usageLimit;
    @Builder.Default
    private Integer usedCount = 0;
    private LocalDateTime expiryDate;
    @Builder.Default
    private boolean active = true;
    @Builder.Default
    private LocalDateTime createdAt = LocalDateTime.now();
}
