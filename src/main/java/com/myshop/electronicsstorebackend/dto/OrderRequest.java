package com.myshop.electronicsstorebackend.dto;
import java.util.List;
import java.util.Objects;
public record OrderRequest(
        List<OrderItemRequest> items,
        Long shippingAddressId,
        DirectShippingAddressRequest directShippingAddress,
        String couponCode,
        String paymentMethod
) {
    public OrderRequest {
        Objects.requireNonNull(items, "Order items cannot be null");
        if (items.isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item");
        }
        if (shippingAddressId == null && directShippingAddress == null) {
            throw new IllegalArgumentException("Either shipping address ID or direct shipping address must be provided");
        }
        if (shippingAddressId != null && directShippingAddress != null) {
            throw new IllegalArgumentException("Cannot provide both shipping address ID and direct shipping address");
        }
    }
}
