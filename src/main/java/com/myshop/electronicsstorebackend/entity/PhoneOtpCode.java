package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
@Entity
@Table(name = "phone_otp_codes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PhoneOtpCode {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long otpId;
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    private String otpCode;
    private LocalDateTime expiryDate;
    @Builder.Default
    private Boolean used = false;
}
