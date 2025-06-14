package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.dto.ProductImageRequest;
import com.myshop.electronicsstorebackend.dto.ProductImageResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.ProductImage;
import org.springframework.stereotype.Component;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
@Component
public class ProductImageMapper {
    public ProductImage toEntity(ProductImageRequest request, Product product) {
        return ProductImage.builder()
                .product(product)
                .imageUrl(request.imageUrl())
                .imageName(request.imageName())
                .isPrimary(request.isPrimary() != null ? request.isPrimary() : false)
                .displayOrder(request.displayOrder() != null ? request.displayOrder() : 0)
                .uploadedAt(LocalDateTime.now())
                .imageType(request.imageType())
                .fileSize(request.fileSize())
                .build();
    }
    public ProductImageResponse toResponse(ProductImage productImage) {
        return new ProductImageResponse(
                productImage.getId(),
                productImage.getProduct().getId(),
                productImage.getProduct().getName(),
                productImage.getImageUrl(),
                productImage.getImageName(),
                productImage.getIsPrimary(),
                productImage.getDisplayOrder(),
                productImage.getUploadedAt(),
                productImage.getImageType(),
                productImage.getFileSize()
        );
    }
    public List<ProductImageResponse> toResponseList(List<ProductImage> productImages) {
        return productImages.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }
    public void updateEntity(ProductImage existingImage, ProductImageRequest request) {
        if (request.imageUrl() != null) {
            existingImage.setImageUrl(request.imageUrl());
        }
        if (request.imageName() != null) {
            existingImage.setImageName(request.imageName());
        }
        if (request.isPrimary() != null) {
            existingImage.setIsPrimary(request.isPrimary());
        }
        if (request.displayOrder() != null) {
            existingImage.setDisplayOrder(request.displayOrder());
        }
        if (request.imageType() != null) {
            existingImage.setImageType(request.imageType());
        }
        if (request.fileSize() != null) {
            existingImage.setFileSize(request.fileSize());
        }
    }
}
