package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.CouponRequest;
import com.myshop.electronicsstorebackend.dto.CouponResponse;
import com.myshop.electronicsstorebackend.entity.Coupon;
import com.myshop.electronicsstorebackend.mapper.CouponMapper;
import com.myshop.electronicsstorebackend.repository.CouponRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
@Service
@RequiredArgsConstructor
public class CouponServiceImpl implements ICouponService {
    private final CouponRepository couponRepository;
    private final CouponMapper couponMapper;
    @Override
    @Transactional
    public CouponResponse createCoupon(CouponRequest request) {
        try {
            if (couponRepository.existsByCode(request.code())) {
                throw new IllegalArgumentException("Coupon code '" + request.code() + "' already exists. Please choose a different code.");
            }
            LocalDateTime expiryDateTime = request.getExpiryDateTime();
            if (expiryDateTime.isBefore(LocalDateTime.now())) {
                throw new IllegalArgumentException("Expiry date cannot be in the past. Please select a future date.");
            }
            Coupon coupon = couponMapper.toEntity(request);
            Coupon savedCoupon = couponRepository.save(coupon);
            return couponMapper.toResponse(savedCoupon);
        } catch (IllegalArgumentException e) {
            throw e; // Re-throw validation errors as-is
        } catch (Exception e) {
            throw new RuntimeException("Failed to create coupon: " + e.getMessage());
        }
    }
    @Override
    public List<CouponResponse> getAllCoupons() {
        List<Coupon> coupons = couponRepository.findAll();
        return couponMapper.toResponseList(coupons);
    }
    @Override
    public CouponResponse getCouponById(Long id) {
        Coupon coupon = couponRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Coupon not found with id: " + id));
        return couponMapper.toResponse(coupon);
    }
    @Override
    @Transactional
    public CouponResponse updateCoupon(Long id, Map<String, Object> updates) {
        try {
            Coupon coupon = couponRepository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Coupon not found with ID: " + id));
            updates.forEach((key, value) -> {
                try {
                    switch (key) {
                        case "code" -> {
                            String newCode = (String) value;
                            if (newCode == null || newCode.trim().isEmpty()) {
                                throw new IllegalArgumentException("Coupon code cannot be empty");
                            }
                            if (!coupon.getCode().equals(newCode) && couponRepository.existsByCode(newCode)) {
                                throw new IllegalArgumentException("Coupon code '" + newCode + "' already exists. Please choose a different code.");
                            }
                            coupon.setCode(newCode.trim().toUpperCase());
                        }
                        case "discountPercentage" -> {
                            if (value != null) {
                                Integer percentage = (Integer) value;
                                if (percentage < 0 || percentage > 100) {
                                    throw new IllegalArgumentException("Discount percentage must be between 0 and 100");
                                }
                                coupon.setDiscountPercentage(percentage);
                                coupon.setDiscountAmount(null); // Clear discount amount if percentage is set
                            } else {
                                coupon.setDiscountPercentage(null);
                            }
                        }
                        case "discountAmount" -> {
                            if (value != null) {
                                BigDecimal amount = new BigDecimal(value.toString());
                                if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                                    throw new IllegalArgumentException("Discount amount must be greater than 0");
                                }
                                coupon.setDiscountAmount(amount);
                                coupon.setDiscountPercentage(null); // Clear percentage if amount is set
                            } else {
                                coupon.setDiscountAmount(null);
                            }
                        }
                        case "minimumOrderAmount" -> {
                            if (value != null) {
                                BigDecimal minAmount = new BigDecimal(value.toString());
                                if (minAmount.compareTo(BigDecimal.ZERO) < 0) {
                                    throw new IllegalArgumentException("Minimum order amount cannot be negative");
                                }
                                coupon.setMinimumOrderAmount(minAmount);
                            } else {
                                coupon.setMinimumOrderAmount(null);
                            }
                        }
                        case "usageLimit" -> {
                            if (value != null) {
                                Integer limit = (Integer) value;
                                if (limit < 1) {
                                    throw new IllegalArgumentException("Usage limit must be at least 1");
                                }
                                if (limit < coupon.getUsedCount()) {
                                    throw new IllegalArgumentException("Usage limit cannot be less than current usage count (" + coupon.getUsedCount() + ")");
                                }
                                coupon.setUsageLimit(limit);
                            } else {
                                coupon.setUsageLimit(null);
                            }
                        }
                        case "usedCount" -> {
                            Integer count = (Integer) value;
                            if (count < 0) {
                                throw new IllegalArgumentException("Used count cannot be negative");
                            }
                            if (coupon.getUsageLimit() != null && count > coupon.getUsageLimit()) {
                                throw new IllegalArgumentException("Used count cannot exceed usage limit");
                            }
                            coupon.setUsedCount(count);
                        }
                        case "expiryDate" -> {
                            if (value instanceof String dateStr) {
                                try {
                                    LocalDateTime expiryDateTime;
                                    if (dateStr.contains("T")) {
                                        expiryDateTime = LocalDateTime.parse(dateStr);
                                    } else {
                                        expiryDateTime = java.time.LocalDate.parse(dateStr).atTime(23, 59, 59);
                                    }
                                    if (coupon.isActive() && expiryDateTime.isBefore(LocalDateTime.now())) {
                                        throw new IllegalArgumentException("Expiry date cannot be in the past for active coupons");
                                    }
                                    coupon.setExpiryDate(expiryDateTime);
                                } catch (Exception e) {
                                    throw new IllegalArgumentException("Invalid date format. Use YYYY-MM-DD or YYYY-MM-DDTHH:mm:ss");
                                }
                            } else if (value instanceof LocalDateTime) {
                                LocalDateTime expiryDateTime = (LocalDateTime) value;
                                if (coupon.isActive() && expiryDateTime.isBefore(LocalDateTime.now())) {
                                    throw new IllegalArgumentException("Expiry date cannot be in the past for active coupons");
                                }
                                coupon.setExpiryDate(expiryDateTime);
                            }
                        }
                        case "active" -> coupon.setActive((Boolean) value);
                        default -> throw new IllegalArgumentException("Invalid field: " + key);
                    }
                } catch (NumberFormatException e) {
                    throw new IllegalArgumentException("Invalid number format for field '" + key + "': " + value);
                } catch (ClassCastException e) {
                    throw new IllegalArgumentException("Invalid data type for field '" + key + "': " + value);
                }
            });
            if (coupon.getDiscountPercentage() == null && coupon.getDiscountAmount() == null) {
                throw new IllegalArgumentException("Either discount percentage or discount amount must be specified");
            }
            Coupon savedCoupon = couponRepository.save(coupon);
            return couponMapper.toResponse(savedCoupon);
        } catch (IllegalArgumentException e) {
            throw e; // Re-throw validation errors as-is
        } catch (Exception e) {
            throw new RuntimeException("Failed to update coupon: " + e.getMessage());
        }
    }
    @Override
    @Transactional
    public void deleteCoupon(Long id) {
        if (!couponRepository.existsById(id)) {
            throw new RuntimeException("Coupon not found with id: " + id);
        }
        couponRepository.deleteById(id);
    }
    @Override
    public CouponResponse findByCode(String code) {
        Coupon coupon = couponRepository.findByCode(code)
                .orElseThrow(() -> new RuntimeException("Coupon not found with code: " + code));
        return couponMapper.toResponse(coupon);
    }
    @Override
    public List<CouponResponse> getActiveCoupons() {
        List<Coupon> coupons = couponRepository.findByActiveTrue();
        return couponMapper.toResponseList(coupons);
    }
    @Override
    public List<CouponResponse> getExpiredCoupons() {
        List<Coupon> coupons = couponRepository.findByExpiryDateBefore(LocalDateTime.now());
        return couponMapper.toResponseList(coupons);
    }
    @Override
    public boolean isValidCoupon(String code) {
        return couponRepository.findByCode(code)
                .map(coupon -> coupon.isActive() && 
                             coupon.getExpiryDate().isAfter(LocalDateTime.now()) &&
                             (coupon.getUsageLimit() == null || coupon.getUsedCount() < coupon.getUsageLimit()))
                .orElse(false);
    }
    @Override
    public CouponResponse validateCoupon(String code, BigDecimal orderAmount) {
        if (code == null || code.trim().isEmpty()) {
            throw new IllegalArgumentException("Coupon code is required");
        }
        if (orderAmount == null || orderAmount.compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Order amount must be greater than 0");
        }
        Coupon coupon = couponRepository.findByCodeAndActiveTrue(code.trim().toUpperCase())
                .orElseThrow(() -> new IllegalArgumentException("Coupon code '" + code + "' is invalid or has been deactivated"));
        if (coupon.getExpiryDate().isBefore(LocalDateTime.now())) {
            throw new IllegalArgumentException("Coupon '" + code + "' has expired on " + 
                coupon.getExpiryDate().toLocalDate().toString());
        }
        if (coupon.getUsageLimit() != null && coupon.getUsedCount() >= coupon.getUsageLimit()) {
            throw new IllegalArgumentException("Coupon '" + code + "' has reached its usage limit (" + 
                coupon.getUsageLimit() + " uses)");
        }
        if (coupon.getMinimumOrderAmount() != null && orderAmount.compareTo(coupon.getMinimumOrderAmount()) < 0) {
            throw new IllegalArgumentException("Minimum order amount of $" + coupon.getMinimumOrderAmount() + 
                " required to use coupon '" + code + "'. Current order: $" + orderAmount);
        }
        if (coupon.getDiscountPercentage() == null && coupon.getDiscountAmount() == null) {
            throw new IllegalArgumentException("Coupon '" + code + "' has invalid discount configuration");
        }
        return couponMapper.toResponse(coupon);
    }
}
