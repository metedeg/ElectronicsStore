package com.myshop.electronicsstorebackend.dto;
import java.util.Objects;
public record ProductImageRequest(
        Long productId,
        String imageUrl,
        String imageName,
        Boolean isPrimary,
        Integer displayOrder,
        String imageType,
        Long fileSize
) {
    public ProductImageRequest {
        Objects.requireNonNull(productId, "Product ID cannot be null");
        Objects.requireNonNull(imageUrl, "Image URL cannot be null");
        Objects.requireNonNull(imageName, "Image name cannot be null");
        if (imageUrl.isBlank()) {
            throw new IllegalArgumentException("Image URL cannot be blank");
        }
        if (imageName.isBlank()) {
            throw new IllegalArgumentException("Image name cannot be blank");
        }
        if (displayOrder != null && displayOrder < 0) {
            throw new IllegalArgumentException("Display order cannot be negative");
        }
        if (fileSize != null && fileSize < 0) {
            throw new IllegalArgumentException("File size cannot be negative");
        }
    }
}
