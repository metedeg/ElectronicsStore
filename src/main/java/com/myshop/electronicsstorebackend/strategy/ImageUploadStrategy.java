package com.myshop.electronicsstorebackend.strategy;
import org.springframework.web.multipart.MultipartFile;
// GoF Strategy Pattern: Defines algorithm family for image upload methods
public interface ImageUploadStrategy {
    String uploadImage(MultipartFile file, String fileName);
    boolean deleteImage(String imageUrl);
    String getUploadType();
}
