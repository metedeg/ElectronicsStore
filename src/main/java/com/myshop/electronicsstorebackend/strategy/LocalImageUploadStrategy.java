package com.myshop.electronicsstorebackend.strategy;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
// GoF Strategy Pattern: Concrete strategy for local file system image upload
@Component
@Slf4j
public class LocalImageUploadStrategy implements ImageUploadStrategy {
    @Value("${app.upload.dir:uploads/images}")
    private String uploadDir;
    @Value("${app.base.url:http://localhost:8080}")
    private String baseUrl;
    @Override
    public String uploadImage(MultipartFile file, String fileName) {
        try {
            Path uploadPath = Paths.get(uploadDir);
            if (!Files.exists(uploadPath)) {
                Files.createDirectories(uploadPath);
            }
            Path filePath = uploadPath.resolve(fileName);
            Files.copy(file.getInputStream(), filePath, StandardCopyOption.REPLACE_EXISTING);
            String imageUrl = baseUrl + "/images/" + fileName;
            log.info("Image uploaded successfully: {}", imageUrl);
            return imageUrl;
        } catch (IOException e) {
            log.error("Failed to upload image: {}", e.getMessage());
            throw new RuntimeException("Failed to upload image: " + e.getMessage());
        }
    }
    @Override
    public boolean deleteImage(String imageUrl) {
        try {
            String fileName = imageUrl.substring(imageUrl.lastIndexOf("/") + 1);
            Path filePath = Paths.get(uploadDir, fileName);
            if (Files.exists(filePath)) {
                Files.delete(filePath);
                log.info("Image deleted successfully: {}", imageUrl);
                return true;
            }
            return false;
        } catch (IOException e) {
            log.error("Failed to delete image: {}", e.getMessage());
            return false;
        }
    }
    @Override
    public String getUploadType() {
        return "LOCAL";
    }
}
