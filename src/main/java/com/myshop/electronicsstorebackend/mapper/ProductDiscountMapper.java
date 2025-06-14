package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.ProductDiscountResponse;
import com.myshop.electronicsstorebackend.entity.ProductDiscount;
import org.springframework.stereotype.Component;
import java.util.List;
import java.util.stream.Collectors;
@Component
public class ProductDiscountMapper {
    public ProductDiscountResponse toProductDiscountResponse(ProductDiscount discount) {
        if (discount == null) {
            return null;
        }
        return new ProductDiscountResponse(
            discount.getId(),
            discount.getProduct().getId(),
            discount.getProduct().getName(),
            discount.getDiscountPercentage(),
            discount.getDescription(),
            discount.getStartDate(),
            discount.getEndDate(),
            discount.getIsActive(),
            discount.isCurrentlyActive(),
            discount.getCreatedAt(),
            discount.getCreatedBy()
        );
    }
    public List<ProductDiscountResponse> toProductDiscountResponseList(List<ProductDiscount> discounts) {
        if (discounts == null) {
            return null;
        }
        return discounts.stream()
                .map(this::toProductDiscountResponse)
                .collect(Collectors.toList());
    }
}
