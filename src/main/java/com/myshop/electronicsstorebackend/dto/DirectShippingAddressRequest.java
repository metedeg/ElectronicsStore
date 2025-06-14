package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record DirectShippingAddressRequest(
        String fullName,
        String phone,
        String addressLine,
        String city,
        String district,
        String postalCode,
        String detailedAddress,
        String neighborhood,
        String street
) {
    public DirectShippingAddressRequest {
        Objects.requireNonNull(fullName, "Full name cannot be null");
        Objects.requireNonNull(phone, "Phone cannot be null");
        Objects.requireNonNull(addressLine, "Address line cannot be null");
        Objects.requireNonNull(city, "City cannot be null");
        Objects.requireNonNull(district, "District cannot be null");
        Objects.requireNonNull(postalCode, "Postal code cannot be null");
    }
}
