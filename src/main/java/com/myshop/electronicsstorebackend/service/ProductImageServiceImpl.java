package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ProductImageRequest;
import com.myshop.electronicsstorebackend.dto.ProductImageResponse;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.ProductImage;
import com.myshop.electronicsstorebackend.factory.ImageUploadFactory;
import com.myshop.electronicsstorebackend.mapper.ProductImageMapper;
import com.myshop.electronicsstorebackend.repository.ProductImageRepository;
import com.myshop.electronicsstorebackend.repository.ProductRepository;
import com.myshop.electronicsstorebackend.strategy.ImageUploadStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
@Service
@RequiredArgsConstructor
@Slf4j
public class ProductImageServiceImpl implements IProductImageService {
    private final ProductImageRepository productImageRepository;
    private final ProductRepository productRepository;
    private final ProductImageMapper productImageMapper;
    private final ImageUploadFactory imageUploadFactory;
    @Override
    @Transactional
    public ProductImageResponse uploadImage(Long productId, MultipartFile file) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        String originalFilename = file.getOriginalFilename();
        String extension = originalFilename != null ? 
                originalFilename.substring(originalFilename.lastIndexOf(".")) : ".jpg";
        String fileName = UUID.randomUUID().toString() + extension;
        ImageUploadStrategy uploadStrategy = imageUploadFactory.createUploadStrategy();
        String imageUrl = uploadStrategy.uploadImage(file, fileName);
        ProductImageRequest request = new ProductImageRequest(
                productId,
                imageUrl,
                originalFilename,
                !productImageRepository.existsByProductIdAndIsPrimaryTrue(productId), // First image is primary
                getNextDisplayOrder(productId),
                getFileExtension(originalFilename),
                file.getSize()
        );
        ProductImage productImage = productImageMapper.toEntity(request, product);
        ProductImage savedImage = productImageRepository.save(productImage);
        log.info("Image uploaded successfully for product {}: {}", productId, imageUrl);
        return productImageMapper.toResponse(savedImage);
    }
    @Override
    @Transactional
    public ProductImageResponse addImageByUrl(ProductImageRequest request) {
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        boolean shouldBePrimary = request.isPrimary() != null ? request.isPrimary() :
                !productImageRepository.existsByProductIdAndIsPrimaryTrue(request.productId());
        ProductImageRequest updatedRequest = new ProductImageRequest(
                request.productId(),
                request.imageUrl(),
                request.imageName(),
                shouldBePrimary,
                request.displayOrder() != null ? request.displayOrder() : getNextDisplayOrder(request.productId()),
                request.imageType(),
                request.fileSize()
        );
        ProductImage productImage = productImageMapper.toEntity(updatedRequest, product);
        ProductImage savedImage = productImageRepository.save(productImage);
        if (shouldBePrimary) {
            unsetOtherPrimaryImages(request.productId(), savedImage.getId());
        }
        log.info("Image added by URL for product {}: {}", request.productId(), request.imageUrl());
        return productImageMapper.toResponse(savedImage);
    }
    @Override
    @Transactional
    public ProductImageResponse updateImage(Long imageId, ProductImageRequest request) {
        ProductImage existingImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Product image not found"));
        productImageMapper.updateEntity(existingImage, request);
        ProductImage updatedImage = productImageRepository.save(existingImage);
        if (request.isPrimary() != null && request.isPrimary()) {
            unsetOtherPrimaryImages(existingImage.getProduct().getId(), imageId);
        }
        log.info("Image updated: {}", imageId);
        return productImageMapper.toResponse(updatedImage);
    }
    @Override
    @Transactional
    public void deleteImage(Long imageId) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Product image not found"));
        ImageUploadStrategy uploadStrategy = imageUploadFactory.createUploadStrategy();
        uploadStrategy.deleteImage(productImage.getImageUrl());
        productImageRepository.delete(productImage);
        log.info("Image deleted: {}", imageId);
    }
    @Override
    public ProductImageResponse getImageById(Long imageId) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Product image not found"));
        return productImageMapper.toResponse(productImage);
    }
    @Override
    public List<ProductImageResponse> getImagesByProductId(Long productId) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderByDisplayOrderAsc(productId);
        return productImageMapper.toResponseList(images);
    }
    @Override
    public ProductImageResponse getPrimaryImageByProductId(Long productId) {
        ProductImage primaryImage = productImageRepository.findByProductIdAndIsPrimaryTrue(productId)
                .orElseThrow(() -> new RuntimeException("Primary image not found for product"));
        return productImageMapper.toResponse(primaryImage);
    }
    @Override
    @Transactional
    public ProductImageResponse setPrimaryImage(Long imageId) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Product image not found"));
        unsetOtherPrimaryImages(productImage.getProduct().getId(), imageId);
        productImage.setIsPrimary(true);
        ProductImage updatedImage = productImageRepository.save(productImage);
        log.info("Primary image set: {}", imageId);
        return productImageMapper.toResponse(updatedImage);
    }
    @Override
    @Transactional
    public void updateDisplayOrder(Long imageId, Integer displayOrder) {
        ProductImage productImage = productImageRepository.findById(imageId)
                .orElseThrow(() -> new RuntimeException("Product image not found"));
        productImage.setDisplayOrder(displayOrder);
        productImageRepository.save(productImage);
        log.info("Display order updated for image {}: {}", imageId, displayOrder);
    }
    @Override
    @Transactional
    public void deleteAllImagesByProductId(Long productId) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderByDisplayOrderAsc(productId);
        ImageUploadStrategy uploadStrategy = imageUploadFactory.createUploadStrategy();
        images.forEach(image -> uploadStrategy.deleteImage(image.getImageUrl()));
        productImageRepository.deleteByProductId(productId);
        log.info("All images deleted for product: {}", productId);
    }
    private Integer getNextDisplayOrder(Long productId) {
        Long count = productImageRepository.countByProductId(productId);
        return count.intValue();
    }
    private String getFileExtension(String filename) {
        if (filename == null || !filename.contains(".")) {
            return "UNKNOWN";
        }
        return filename.substring(filename.lastIndexOf(".") + 1).toUpperCase();
    }
    @Transactional
    private void unsetOtherPrimaryImages(Long productId, Long excludeImageId) {
        List<ProductImage> images = productImageRepository.findByProductIdOrderByDisplayOrderAsc(productId);
        images.stream()
                .filter(img -> !img.getId().equals(excludeImageId) && img.getIsPrimary())
                .forEach(img -> {
                    img.setIsPrimary(false);
                    productImageRepository.save(img);
                });
    }
}
