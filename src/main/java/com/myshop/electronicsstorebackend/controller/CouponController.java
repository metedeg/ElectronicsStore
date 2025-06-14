package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.CouponRequest;
import com.myshop.electronicsstorebackend.dto.CouponResponse;
import com.myshop.electronicsstorebackend.dto.CouponValidationRequest;
import com.myshop.electronicsstorebackend.service.ICouponService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
@RestController
@RequiredArgsConstructor
public class CouponController {
    private final ICouponService couponService;
    @PostMapping("/api/coupons/validate")
    public ResponseEntity<ApiResponse<CouponResponse>> validateCoupon(@RequestBody CouponValidationRequest request) {
        CouponResponse response = couponService.validateCoupon(request.code(), request.orderAmount());
        return ResponseUtil.success("Coupon validated successfully", response);
    }
    @PostMapping("/api/admin/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> createCoupon(@RequestBody CouponRequest request) {
        CouponResponse coupon = couponService.createCoupon(request);
        return ResponseUtil.created("Coupon created successfully", coupon);
    }
    @GetMapping("/api/admin/coupons")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CouponResponse>>> getAllCoupons() {
        List<CouponResponse> coupons = couponService.getAllCoupons();
        return ResponseUtil.success("Coupons retrieved successfully", coupons);
    }
    @GetMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> getCouponById(@PathVariable Long id) {
        CouponResponse coupon = couponService.getCouponById(id);
        return ResponseUtil.success("Coupon retrieved successfully", coupon);
    }
    @GetMapping("/api/admin/coupons/code/{code}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> getCouponByCode(@PathVariable String code) {
        CouponResponse coupon = couponService.findByCode(code);
        return ResponseUtil.success("Coupon retrieved successfully", coupon);
    }
    @GetMapping("/api/admin/coupons/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CouponResponse>>> getActiveCoupons() {
        List<CouponResponse> coupons = couponService.getActiveCoupons();
        return ResponseUtil.success("Active coupons retrieved successfully", coupons);
    }
    @GetMapping("/api/admin/coupons/expired")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<CouponResponse>>> getExpiredCoupons() {
        List<CouponResponse> coupons = couponService.getExpiredCoupons();
        return ResponseUtil.success("Expired coupons retrieved successfully", coupons);
    }
    @GetMapping("/api/admin/coupons/validate/{code}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> validateCouponByCode(@PathVariable String code) {
        boolean isValid = couponService.isValidCoupon(code);
        String message = isValid ? "Coupon is valid" : "Coupon is invalid or expired";
        return ResponseUtil.success(message, isValid);
    }
    @PatchMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> patchCoupon(@PathVariable Long id, @RequestBody Map<String, Object> updates) {
        CouponResponse updated = couponService.updateCoupon(id, updates);
        return ResponseUtil.success("Coupon updated successfully", updated);
    }
    @PutMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<CouponResponse>> updateCoupon(@PathVariable Long id, @RequestBody CouponRequest request) {
        Map<String, Object> updates = new HashMap<>();
        updates.put("code", request.code());
        updates.put("discountPercentage", request.discountPercentage());
        updates.put("discountAmount", request.discountAmount());
        updates.put("minimumOrderAmount", request.minimumOrderAmount());
        updates.put("usageLimit", request.usageLimit());
        updates.put("expiryDate", request.expiryDate());
        updates.put("active", request.active());
        CouponResponse updated = couponService.updateCoupon(id, updates);
        return ResponseUtil.success("Coupon updated successfully", updated);
    }
    @DeleteMapping("/api/admin/coupons/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteCoupon(@PathVariable Long id) {
        couponService.deleteCoupon(id);
        return ResponseUtil.success("Coupon deleted successfully", "Coupon deleted");
    }
}
