package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.*;
import com.myshop.electronicsstorebackend.entity.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import jakarta.persistence.EntityManager;
import jakarta.persistence.Query;
import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Component
public class OrderMapper {
    
    @Autowired
    private EntityManager entityManager;

    public OrderResponse toOrderResponse(Order order) {
        List<OrderItemResponse> itemResponses = null;
        if (order.getItems() != null) {
            itemResponses = order.getItems().stream()
                    .map(this::toOrderItemResponse)
                    .collect(Collectors.toList());
        }

        ShippingAddressResponse shippingAddressResponse = null;
        if (order.getShippingAddress() != null) {
            shippingAddressResponse = toShippingAddressResponse(order.getShippingAddress());
        }

        PaymentResponse paymentResponse = null;
        if (order.getPayment() != null) {
            paymentResponse = toPaymentResponse(order.getPayment());
        }

        CouponResponse couponResponse = null;
        if (order.getCoupon() != null) {
            couponResponse = toCouponResponse(order.getCoupon());
        }

        return new OrderResponse(
                order.getId(),
                order.getUser().getId(),
                order.getUser().getFirstName() + " " + order.getUser().getLastName(),
                order.getUser().getEmail(),
                order.getOrderDate().toString(),
                order.getStatus().name(),
                order.getTotalAmount(),
                itemResponses,
                shippingAddressResponse,
                paymentResponse,
                couponResponse
        );
    }

    public OrderItemResponse toOrderItemResponse(OrderItem item) {
        Product product = item.getProduct();
        
        // Primary image'ı al - sadece String olarak
        String imageUrl = getPrimaryImageUrl(product.getId());
        
        ProductResponse productResponse = new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                item.getUnitPrice(),
                false,
                BigDecimal.ZERO,
                product.getStock(),
                imageUrl, // Primary image URL'ini kullan
                product.getCategory() != null ? product.getCategory().getName() : null,
                product.getBrand() != null ? product.getBrand().getName() : null
        );

        return new OrderItemResponse(
                item.getId(),
                productResponse,
                item.getQuantity(),
                item.getUnitPrice(),
                item.getPrice()
        );
    }

    public ShippingAddressResponse toShippingAddressResponse(ShippingAddress address) {
        return new ShippingAddressResponse(
                address.getId(),
                address.getFullName(),
                address.getPhone(),
                address.getAddressLine(),
                address.getCity(),
                address.getDistrict(),
                address.getPostalCode(),
                address.getDetailedAddress(),
                address.getNeighborhood(),
                address.getStreet()
        );
    }

    public PaymentResponse toPaymentResponse(Payment payment) {
        String paymentDateStr = null;
        if (payment.getPaymentDate() != null) {
            paymentDateStr = payment.getPaymentDate().toString();
        }
        return new PaymentResponse(
                payment.getId(),
                payment.getAmount(),
                payment.getMethod().name(),
                payment.getStatus(),
                payment.getTransactionId(),
                paymentDateStr
        );
    }

    public CouponResponse toCouponResponse(Coupon coupon) {
        String discountType;
        BigDecimal discountValue;
        if (coupon.getDiscountPercentage() != null && coupon.getDiscountPercentage() > 0) {
            discountType = "PERCENTAGE";
            discountValue = BigDecimal.valueOf(coupon.getDiscountPercentage());
        } else if (coupon.getDiscountAmount() != null) {
            discountType = "FIXED_AMOUNT";
            discountValue = coupon.getDiscountAmount();
        } else {
            discountType = "NONE";
            discountValue = BigDecimal.ZERO;
        }
        return new CouponResponse(
                coupon.getId(),
                coupon.getCode(),
                discountType,
                discountValue,
                coupon.getMinimumOrderAmount(),
                coupon.getUsageLimit(),
                coupon.getUsedCount(),
                coupon.isActive(),
                coupon.getExpiryDate(),
                coupon.getCreatedAt()
        );
    }

    public List<OrderResponse> toOrderResponseList(List<Order> orders) {
        return orders.stream()
                .map(this::toOrderResponse)
                .collect(Collectors.toList());
    }

    public OrderStatusHistoryResponse toOrderStatusHistoryResponse(OrderStatusHistory history) {
        return new OrderStatusHistoryResponse(
                history.getId(),
                history.getOrder().getId(),
                history.getStatus().name(),
                history.getUpdatedAt(),
                history.getDescription()
        );
    }

    public List<OrderStatusHistoryResponse> toOrderStatusHistoryResponseList(List<OrderStatusHistory> histories) {
        return histories.stream()
                .map(this::toOrderStatusHistoryResponse)
                .collect(Collectors.toList());
    }

    private String getPrimaryImageUrl(Long productId) {
        try {
            Query query = entityManager.createQuery(
                "SELECT pi.imageUrl FROM ProductImage pi WHERE pi.product.id = :productId AND pi.isPrimary = true", 
                String.class
            );
            query.setParameter("productId", productId);
            List<String> results = query.getResultList();
            return results.isEmpty() ? null : results.get(0);
        } catch (Exception e) {
            return null; // Hata durumunda null döner
        }
    }
}
