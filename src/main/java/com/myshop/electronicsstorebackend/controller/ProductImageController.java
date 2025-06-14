package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.ProductImageRequest;
import com.myshop.electronicsstorebackend.dto.ProductImageResponse;
import com.myshop.electronicsstorebackend.service.IProductImageService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
@RestController
@RequestMapping("/api/product-images")
@RequiredArgsConstructor
public class ProductImageController {
    private final IProductImageService productImageService;
    @PostMapping("/upload/{productId}")
    public ResponseEntity<ApiResponse<ProductImageResponse>> uploadImage(
            @PathVariable Long productId,
            @RequestParam("file") MultipartFile file) {
        try {
            ProductImageResponse response = productImageService.uploadImage(productId, file);
            return ResponseUtil.success("Image uploaded successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to upload image: " + e.getMessage());
        }
    }
    @PostMapping("/add-by-url")
    public ResponseEntity<ApiResponse<ProductImageResponse>> addImageByUrl(@RequestBody ProductImageRequest request) {
        try {
            ProductImageResponse response = productImageService.addImageByUrl(request);
            return ResponseUtil.success("Image added successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to add image: " + e.getMessage());
        }
    }
    @PutMapping("/{imageId}")
    public ResponseEntity<ApiResponse<ProductImageResponse>> updateImage(
            @PathVariable Long imageId,
            @RequestBody ProductImageRequest request) {
        try {
            ProductImageResponse response = productImageService.updateImage(imageId, request);
            return ResponseUtil.success("Image updated successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to update image: " + e.getMessage());
        }
    }
    @DeleteMapping("/{imageId}")
    public ResponseEntity<ApiResponse<Void>> deleteImage(@PathVariable Long imageId) {
        try {
            productImageService.deleteImage(imageId);
            return ResponseUtil.success("Image deleted successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to delete image: " + e.getMessage());
        }
    }
    @GetMapping("/{imageId}")
    public ResponseEntity<ApiResponse<ProductImageResponse>> getImageById(@PathVariable Long imageId) {
        try {
            ProductImageResponse response = productImageService.getImageById(imageId);
            return ResponseUtil.success("Image retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve image: " + e.getMessage());
        }
    }
    @GetMapping("/product/{productId}")
    public ResponseEntity<ApiResponse<List<ProductImageResponse>>> getImagesByProductId(@PathVariable Long productId) {
        try {
            List<ProductImageResponse> responses = productImageService.getImagesByProductId(productId);
            return ResponseUtil.success("Images retrieved successfully", responses);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve images: " + e.getMessage());
        }
    }
    @GetMapping("/product/{productId}/primary")
    public ResponseEntity<ApiResponse<ProductImageResponse>> getPrimaryImageByProductId(@PathVariable Long productId) {
        try {
            ProductImageResponse response = productImageService.getPrimaryImageByProductId(productId);
            return ResponseUtil.success("Primary image retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve primary image: " + e.getMessage());
        }
    }
    @PutMapping("/{imageId}/set-primary")
    public ResponseEntity<ApiResponse<ProductImageResponse>> setPrimaryImage(@PathVariable Long imageId) {
        try {
            ProductImageResponse response = productImageService.setPrimaryImage(imageId);
            return ResponseUtil.success("Primary image set successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to set primary image: " + e.getMessage());
        }
    }
    @PutMapping("/{imageId}/display-order")
    public ResponseEntity<ApiResponse<Void>> updateDisplayOrder(
            @PathVariable Long imageId,
            @RequestParam Integer displayOrder) {
        try {
            productImageService.updateDisplayOrder(imageId, displayOrder);
            return ResponseUtil.success("Display order updated successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to update display order: " + e.getMessage());
        }
    }
    @DeleteMapping("/product/{productId}/all")
    public ResponseEntity<ApiResponse<Void>> deleteAllImagesByProductId(@PathVariable Long productId) {
        try {
            productImageService.deleteAllImagesByProductId(productId);
            return ResponseUtil.success("All images deleted successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to delete images: " + e.getMessage());
        }
    }
}
