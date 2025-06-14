package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.CouponRequest;
import com.myshop.electronicsstorebackend.dto.CouponResponse;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;
public interface ICouponService {
    CouponResponse createCoupon(CouponRequest request);
    List<CouponResponse> getAllCoupons();
    CouponResponse getCouponById(Long id);
    CouponResponse updateCoupon(Long id, Map<String, Object> updates);
    void deleteCoupon(Long id);
    CouponResponse findByCode(String code);
    List<CouponResponse> getActiveCoupons();
    List<CouponResponse> getExpiredCoupons();
    boolean isValidCoupon(String code);
    CouponResponse validateCoupon(String code, BigDecimal orderAmount);
}
