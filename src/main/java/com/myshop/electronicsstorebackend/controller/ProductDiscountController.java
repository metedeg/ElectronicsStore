package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.ProductDiscountRequest;
import com.myshop.electronicsstorebackend.dto.ProductDiscountResponse;
import com.myshop.electronicsstorebackend.service.IProductDiscountService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Optional;
@RestController
@RequestMapping("/api/admin/discounts")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class ProductDiscountController {
    private final IProductDiscountService productDiscountService;
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDiscountResponse>> createDiscount(
            @Valid @RequestBody ProductDiscountRequest request,
            Authentication authentication) {
        ProductDiscountResponse discount = productDiscountService.createDiscount(request, authentication.getName());
        return ResponseUtil.created("Product discount created successfully", discount);
    }
    @PutMapping("/{discountId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDiscountResponse>> updateDiscount(
            @PathVariable Long discountId,
            @Valid @RequestBody ProductDiscountRequest request,
            Authentication authentication) {
        ProductDiscountResponse discount = productDiscountService.updateDiscount(discountId, request, authentication.getName());
        return ResponseUtil.success("Product discount updated successfully", discount);
    }
    @DeleteMapping("/{discountId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deleteDiscount(
            @PathVariable Long discountId,
            Authentication authentication) {
        productDiscountService.deleteDiscount(discountId, authentication.getName());
        return ResponseUtil.success("Product discount deleted successfully");
    }
    @PatchMapping("/{discountId}/deactivate")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deactivateDiscount(
            @PathVariable Long discountId,
            Authentication authentication) {
        productDiscountService.deactivateDiscount(discountId, authentication.getName());
        return ResponseUtil.success("Product discount deactivated successfully");
    }
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDiscountResponse>>> getAllDiscounts() {
        List<ProductDiscountResponse> discounts = productDiscountService.getAllDiscounts();
        return ResponseUtil.success("All discounts retrieved successfully", discounts);
    }
    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDiscountResponse>>> getActiveDiscounts() {
        List<ProductDiscountResponse> discounts = productDiscountService.getActiveDiscounts();
        return ResponseUtil.success("Active discounts retrieved successfully", discounts);
    }
    @GetMapping("/upcoming")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDiscountResponse>>> getUpcomingDiscounts() {
        List<ProductDiscountResponse> discounts = productDiscountService.getUpcomingDiscounts();
        return ResponseUtil.success("Upcoming discounts retrieved successfully", discounts);
    }
    @GetMapping("/expired")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDiscountResponse>>> getExpiredDiscounts() {
        List<ProductDiscountResponse> discounts = productDiscountService.getExpiredDiscounts();
        return ResponseUtil.success("Expired discounts retrieved successfully", discounts);
    }
    @GetMapping("/{discountId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDiscountResponse>> getDiscountById(@PathVariable Long discountId) {
        ProductDiscountResponse discount = productDiscountService.getDiscountById(discountId);
        return ResponseUtil.success("Discount retrieved successfully", discount);
    }
    @GetMapping("/product/{productId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<List<ProductDiscountResponse>>> getDiscountsByProduct(@PathVariable Long productId) {
        List<ProductDiscountResponse> discounts = productDiscountService.getDiscountsByProduct(productId);
        return ResponseUtil.success("Product discounts retrieved successfully", discounts);
    }
    @GetMapping("/product/{productId}/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<ProductDiscountResponse>> getActiveDiscountByProduct(@PathVariable Long productId) {
        Optional<ProductDiscountResponse> discount = productDiscountService.getActiveDiscountByProduct(productId);
        if (discount.isPresent()) {
            return ResponseUtil.success("Active discount found", discount.get());
        } else {
            return ResponseUtil.success("No active discount found for this product", null);
        }
    }
    @PostMapping("/maintenance/deactivate-expired")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> deactivateExpiredDiscounts() {
        productDiscountService.deactivateExpiredDiscounts();
        return ResponseUtil.success("Expired discounts deactivated successfully");
    }
}
