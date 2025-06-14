package com.myshop.electronicsstorebackend.dto;
import lombok.*;
@Data
@Builder
public class UserAddressResponse {
    private Long id;
    private String title;
    private String fullName;
    private String phone;
    private String addressLine;
    private String city;
    private String district;
    private String postalCode;
    private String detailedAddress;
    private String neighborhood;
    private String street;
}
