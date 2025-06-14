package com.myshop.electronicsstorebackend.dto;
import java.math.BigDecimal;
import java.util.List;
public record OrderResponse(
        Long id,
        Long userId,
        String customerName,
        String customerEmail,
        String orderDate,
        String status,
        BigDecimal totalAmount,
        List<OrderItemResponse> items,
        ShippingAddressResponse shippingAddress,
        PaymentResponse payment,
        CouponResponse coupon
) {}
