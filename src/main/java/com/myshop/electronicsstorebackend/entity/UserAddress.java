package com.myshop.electronicsstorebackend.entity;
import jakarta.persistence.*;
import lombok.*;
@Entity
@Table(name = "user_addresses")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserAddress {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne
    @JoinColumn(name = "user_id", nullable = false)
    private User user;
    private String fullName;
    private String phone;
    private String addressLine;
    private String city;
    private String district;
    private String postalCode;
    private String detailedAddress;
    private String neighborhood;
    private String street;
    private String title;
}
