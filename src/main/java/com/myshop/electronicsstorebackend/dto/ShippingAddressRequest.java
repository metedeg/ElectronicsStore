package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record ShippingAddressRequest(
        String fullName,
        String phone,
        String street,
        String neighborhood,
        String detailedAddress,
        String city,
        String district,
        String postalCode
) {
    public ShippingAddressRequest {
        Objects.requireNonNull(fullName, "Full name cannot be null");
        Objects.requireNonNull(phone, "Phone cannot be null");
        Objects.requireNonNull(city, "City cannot be null");
        Objects.requireNonNull(district, "District cannot be null");
    }
}
