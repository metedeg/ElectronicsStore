package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.ProductResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.Review;
import com.myshop.electronicsstorebackend.entity.ProductDiscount;
import com.myshop.electronicsstorebackend.repository.ReviewRepository;
import com.myshop.electronicsstorebackend.repository.ProductDiscountRepository;
import com.myshop.electronicsstorebackend.service.IProductImageService;
import com.myshop.electronicsstorebackend.dto.ProductImageResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;
@Component
@RequiredArgsConstructor
public class ProductMapper {
    private final ReviewRepository reviewRepository;
    private final ProductDiscountRepository productDiscountRepository;
    private final IProductImageService productImageService;
    public ProductResponse toProductResponse(Product product) {
        Optional<ProductDiscount> activeDiscount = productDiscountRepository
                .findActiveDiscountByProduct(product, LocalDateTime.now());
        BigDecimal discountedPrice = product.getPrice();
        Boolean hasDiscount = false;
        BigDecimal discountPercentage = BigDecimal.ZERO;
        if (activeDiscount.isPresent()) {
            ProductDiscount discount = activeDiscount.get();
            hasDiscount = true;
            discountPercentage = discount.getDiscountPercentage();
            BigDecimal discountAmount = product.getPrice()
                    .multiply(discountPercentage)
                    .divide(BigDecimal.valueOf(100));
            discountedPrice = product.getPrice().subtract(discountAmount);
        }
        String imageUrl = getPrimaryImageUrl(product.getId());
        return new ProductResponse(
                product.getId(),
                product.getName(),
                product.getDescription(),
                product.getPrice(),
                discountedPrice,
                hasDiscount,
                discountPercentage,
                product.getStock(),
                imageUrl,
                product.getCategory() != null ? product.getCategory().getName() : null,
                product.getBrand() != null ? product.getBrand().getName() : null
        );
    }
    public List<ProductResponse> toProductResponseList(List<Product> products) {
        return products.stream()
                .map(this::toProductResponse)
                .collect(Collectors.toList());
    }
    private String getPrimaryImageUrl(Long productId) {
        try {
            ProductImageResponse primaryImage = productImageService.getPrimaryImageByProductId(productId);
            return primaryImage.imageUrl();
        } catch (Exception e) {
            return null;
        }
    }
    private double calculateAverageRating(Long productId) {
        return reviewRepository.findByProductId(productId).stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
    }
}
