package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.CouponRequest;
import com.myshop.electronicsstorebackend.dto.CouponResponse;
import com.myshop.electronicsstorebackend.entity.Coupon;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
@Component
public class CouponMapper {
    public Coupon toEntity(CouponRequest request) {
        return Coupon.builder()
                .code(request.code())
                .discountPercentage(request.discountPercentage())
                .discountAmount(request.discountAmount())
                .minimumOrderAmount(request.minimumOrderAmount())
                .usageLimit(request.usageLimit())
                .usedCount(0)
                .expiryDate(request.getExpiryDateTime())
                .active(request.active() != null ? request.active() : true)
                .createdAt(LocalDateTime.now())
                .build();
    }
    public CouponResponse toResponse(Coupon coupon) {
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
    public List<CouponResponse> toResponseList(List<Coupon> coupons) {
        return coupons.stream()
                .map(this::toResponse)
                .toList();
    }
    public void updateEntityFromRequest(Coupon coupon, CouponRequest request) {
        coupon.setCode(request.code());
        coupon.setDiscountPercentage(request.discountPercentage());
        coupon.setDiscountAmount(request.discountAmount());
        coupon.setMinimumOrderAmount(request.minimumOrderAmount());
        coupon.setUsageLimit(request.usageLimit());
        coupon.setExpiryDate(request.getExpiryDateTime());
        coupon.setActive(request.active() != null ? request.active() : true);
    }
}
