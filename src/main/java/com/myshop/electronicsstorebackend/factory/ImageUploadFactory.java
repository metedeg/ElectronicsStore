package com.myshop.electronicsstorebackend.factory;

// GoF Factory Pattern: Creates appropriate image upload strategy based on upload type
import com.myshop.electronicsstorebackend.strategy.ImageUploadStrategy;
import com.myshop.electronicsstorebackend.strategy.LocalImageUploadStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
@Component
@RequiredArgsConstructor
public class ImageUploadFactory {
    private final LocalImageUploadStrategy localImageUploadStrategy;
    @Value("${app.upload.strategy:LOCAL}")
    private String uploadStrategy;
    public ImageUploadStrategy createUploadStrategy() {
        return createUploadStrategy(uploadStrategy);
    }
    public ImageUploadStrategy createUploadStrategy(String strategyType) {
        switch (strategyType.toUpperCase()) {
            case "LOCAL":
                return localImageUploadStrategy;
            case "AWS_S3":
                throw new UnsupportedOperationException("AWS S3 upload strategy not implemented yet");
            case "CLOUDINARY":
                throw new UnsupportedOperationException("Cloudinary upload strategy not implemented yet");
            default:
                return localImageUploadStrategy;
        }
    }
}
