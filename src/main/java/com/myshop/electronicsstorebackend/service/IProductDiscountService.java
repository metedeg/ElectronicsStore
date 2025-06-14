package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ProductDiscountRequest;
import com.myshop.electronicsstorebackend.dto.ProductDiscountResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
public interface IProductDiscountService {
    ProductDiscountResponse createDiscount(ProductDiscountRequest request, String adminEmail);
    ProductDiscountResponse updateDiscount(Long discountId, ProductDiscountRequest request, String adminEmail);
    void deleteDiscount(Long discountId, String adminEmail);
    void deactivateDiscount(Long discountId, String adminEmail);
    List<ProductDiscountResponse> getAllDiscounts();
    List<ProductDiscountResponse> getActiveDiscounts();
    List<ProductDiscountResponse> getDiscountsByProduct(Long productId);
    Optional<ProductDiscountResponse> getActiveDiscountByProduct(Long productId);
    ProductDiscountResponse getDiscountById(Long discountId);
    BigDecimal calculateDiscountedPrice(Product product);
    BigDecimal calculateDiscountedPrice(Long productId, BigDecimal originalPrice);
    boolean hasActiveDiscount(Long productId);
    void deactivateExpiredDiscounts();
    List<ProductDiscountResponse> getUpcomingDiscounts();
    List<ProductDiscountResponse> getExpiredDiscounts();
}
