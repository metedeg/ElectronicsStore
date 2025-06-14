package com.myshop.electronicsstorebackend.dto;
public record ShippingAddressResponse(
        Long id,
        String fullName,
        String phone,
        String addressLine,
        String city,
        String district,
        String postalCode,
        String detailedAddress,
        String neighborhood,
        String street
) {}
