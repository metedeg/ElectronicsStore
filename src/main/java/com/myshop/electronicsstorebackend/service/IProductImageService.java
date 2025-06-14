package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ProductImageRequest;
import com.myshop.electronicsstorebackend.dto.ProductImageResponse;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
public interface IProductImageService {
    ProductImageResponse uploadImage(Long productId, MultipartFile file);
    ProductImageResponse addImageByUrl(ProductImageRequest request);
    ProductImageResponse updateImage(Long imageId, ProductImageRequest request);
    void deleteImage(Long imageId);
    ProductImageResponse getImageById(Long imageId);
    List<ProductImageResponse> getImagesByProductId(Long productId);
    ProductImageResponse getPrimaryImageByProductId(Long productId);
    ProductImageResponse setPrimaryImage(Long imageId);
    void updateDisplayOrder(Long imageId, Integer displayOrder);
    void deleteAllImagesByProductId(Long productId);
}
