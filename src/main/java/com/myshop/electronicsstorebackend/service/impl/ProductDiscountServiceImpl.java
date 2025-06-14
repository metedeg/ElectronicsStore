package com.myshop.electronicsstorebackend.service.impl;
import com.myshop.electronicsstorebackend.dto.ProductDiscountRequest;
import com.myshop.electronicsstorebackend.dto.ProductDiscountResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.ProductDiscount;
import com.myshop.electronicsstorebackend.mapper.ProductDiscountMapper;
import com.myshop.electronicsstorebackend.repository.ProductDiscountRepository;
import com.myshop.electronicsstorebackend.repository.ProductRepository;
import com.myshop.electronicsstorebackend.service.IProductDiscountService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Service
@RequiredArgsConstructor
@Slf4j
public class ProductDiscountServiceImpl implements IProductDiscountService {
    private final ProductDiscountRepository productDiscountRepository;
    private final ProductRepository productRepository;
    private final ProductDiscountMapper productDiscountMapper;
    @Override
    @Transactional
    public ProductDiscountResponse createDiscount(ProductDiscountRequest request, String adminEmail) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (productDiscountRepository.hasActiveDiscount(request.productId(), LocalDateTime.now())) {
            throw new RuntimeException("Product already has an active discount. Please deactivate the existing discount first.");
        }
        ProductDiscount discount = ProductDiscount.builder()
                .product(product)
                .discountPercentage(request.discountPercentage())
                .description(request.description())
                .startDate(request.startDate())
                .endDate(request.endDate())
                .isActive(true)
                .createdBy(adminEmail)
                .updatedBy(adminEmail)
                .build();
        ProductDiscount savedDiscount = productDiscountRepository.save(discount);
        log.info("Product discount created for product {} by admin {}", product.getName(), adminEmail);
        return productDiscountMapper.toProductDiscountResponse(savedDiscount);
    }
    @Override
    @Transactional
    public ProductDiscountResponse updateDiscount(Long discountId, ProductDiscountRequest request, String adminEmail) {
        ProductDiscount discount = productDiscountRepository.findById(discountId)
                .orElseThrow(() -> new RuntimeException("Discount not found"));
        if (!discount.getProduct().getId().equals(request.productId())) {
            Product newProduct = productRepository.findById(request.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            if (productDiscountRepository.hasActiveDiscount(request.productId(), LocalDateTime.now())) {
                throw new RuntimeException("Target product already has an active discount");
            }
            discount.setProduct(newProduct);
        }
        discount.setDiscountPercentage(request.discountPercentage());
        discount.setDescription(request.description());
        discount.setStartDate(request.startDate());
        discount.setEndDate(request.endDate());
        discount.setUpdatedBy(adminEmail);
        ProductDiscount savedDiscount = productDiscountRepository.save(discount);
        log.info("Product discount {} updated by admin {}", discountId, adminEmail);
        return productDiscountMapper.toProductDiscountResponse(savedDiscount);
    }
    @Override
    @Transactional
    public void deleteDiscount(Long discountId, String adminEmail) {
        ProductDiscount discount = productDiscountRepository.findById(discountId)
                .orElseThrow(() -> new RuntimeException("Discount not found"));
        productDiscountRepository.delete(discount);
        log.info("Product discount {} deleted by admin {}", discountId, adminEmail);
    }
    @Override
    @Transactional
    public void deactivateDiscount(Long discountId, String adminEmail) {
        ProductDiscount discount = productDiscountRepository.findById(discountId)
                .orElseThrow(() -> new RuntimeException("Discount not found"));
        discount.setIsActive(false);
        discount.setUpdatedBy(adminEmail);
        productDiscountRepository.save(discount);
        log.info("Product discount {} deactivated by admin {}", discountId, adminEmail);
    }
    @Override
    public List<ProductDiscountResponse> getAllDiscounts() {
        List<ProductDiscount> discounts = productDiscountRepository.findAll();
        return productDiscountMapper.toProductDiscountResponseList(discounts);
    }
    @Override
    public List<ProductDiscountResponse> getActiveDiscounts() {
        List<ProductDiscount> discounts = productDiscountRepository.findAllActiveDiscounts(LocalDateTime.now());
        return productDiscountMapper.toProductDiscountResponseList(discounts);
    }
    @Override
    public List<ProductDiscountResponse> getDiscountsByProduct(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        List<ProductDiscount> discounts = productDiscountRepository.findByProductOrderByCreatedAtDesc(product);
        return productDiscountMapper.toProductDiscountResponseList(discounts);
    }
    @Override
    public Optional<ProductDiscountResponse> getActiveDiscountByProduct(Long productId) {
        Optional<ProductDiscount> discount = productDiscountRepository.findActiveDiscountByProductId(productId, LocalDateTime.now());
        return discount.map(productDiscountMapper::toProductDiscountResponse);
    }
    @Override
    public ProductDiscountResponse getDiscountById(Long discountId) {
        ProductDiscount discount = productDiscountRepository.findById(discountId)
                .orElseThrow(() -> new RuntimeException("Discount not found"));
        return productDiscountMapper.toProductDiscountResponse(discount);
    }
    @Override
    public BigDecimal calculateDiscountedPrice(Product product) {
        Optional<ProductDiscount> discount = productDiscountRepository.findActiveDiscountByProduct(product, LocalDateTime.now());
        if (discount.isEmpty()) {
            return product.getPrice();
        }
        return calculateDiscountedPrice(product.getId(), product.getPrice());
    }
    @Override
    public BigDecimal calculateDiscountedPrice(Long productId, BigDecimal originalPrice) {
        Optional<ProductDiscount> discount = productDiscountRepository.findActiveDiscountByProductId(productId, LocalDateTime.now());
        if (discount.isEmpty()) {
            return originalPrice;
        }
        BigDecimal discountAmount = originalPrice
                .multiply(discount.get().getDiscountPercentage())
                .divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
        return originalPrice.subtract(discountAmount);
    }
    @Override
    public boolean hasActiveDiscount(Long productId) {
        return productDiscountRepository.hasActiveDiscount(productId, LocalDateTime.now());
    }
    @Override
    @Transactional
    public void deactivateExpiredDiscounts() {
        List<ProductDiscount> expiredDiscounts = productDiscountRepository.findExpiredActiveDiscounts(LocalDateTime.now());
        for (ProductDiscount discount : expiredDiscounts) {
            discount.setIsActive(false);
            discount.setUpdatedBy("SYSTEM");
        }
        productDiscountRepository.saveAll(expiredDiscounts);
        log.info("Deactivated {} expired discounts", expiredDiscounts.size());
    }
    @Override
    public List<ProductDiscountResponse> getUpcomingDiscounts() {
        List<ProductDiscount> discounts = productDiscountRepository.findUpcomingDiscounts(LocalDateTime.now());
        return productDiscountMapper.toProductDiscountResponseList(discounts);
    }
    @Override
    public List<ProductDiscountResponse> getExpiredDiscounts() {
        List<ProductDiscount> discounts = productDiscountRepository.findExpiredActiveDiscounts(LocalDateTime.now());
        return productDiscountMapper.toProductDiscountResponseList(discounts);
    }
}
