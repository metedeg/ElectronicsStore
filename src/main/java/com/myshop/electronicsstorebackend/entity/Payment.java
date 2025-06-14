package com.myshop.electronicsstorebackend.entity;
import com.myshop.electronicsstorebackend.enums.PaymentMethod;
import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
@Entity
@Table(name = "payment")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Payment {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Enumerated(EnumType.STRING)
    @Column(name = "payment_method", nullable = false)
    private PaymentMethod method;
    @Column(nullable = false)
    private Boolean paid;
    @Column(name = "paid_at")
    private LocalDateTime paymentDate;
    @Column(name = "transaction_id", length = 512)
    private String transactionId;
    @OneToOne
    @JoinColumn(name = "order_id", nullable = false)
    private Order order;
    @Column(nullable = false)
    private String status;
    @Column(nullable = false)
    private BigDecimal amount;
}
