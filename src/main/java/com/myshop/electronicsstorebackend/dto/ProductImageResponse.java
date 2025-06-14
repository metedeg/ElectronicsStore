package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
import java.util.Objects;
public record ProductImageResponse(
        Long id,
        Long productId,
        String productName,
        String imageUrl,
        String imageName,
        Boolean isPrimary,
        Integer displayOrder,
        LocalDateTime uploadedAt,
        String imageType,
        Long fileSize
) {
    public ProductImageResponse {
        Objects.requireNonNull(id, "ID cannot be null");
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(imageUrl, "Image URL cannot be null");
        Objects.requireNonNull(imageName, "Image name cannot be null");
        Objects.requireNonNull(uploadedAt, "Upload date cannot be null");
    }
}
