package com.myshop.electronicsstorebackend.util;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import org.springframework.http.ResponseEntity;
public class ResponseUtil {
    private ResponseUtil() {
    }
    public static <T> ResponseEntity<ApiResponse<T>> success(String message, T data) {
        return ResponseEntity.ok(ApiResponse.success(message, data));
    }
    public static <T> ResponseEntity<ApiResponse<T>> created(String message, T data) {
        return ResponseEntity.status(201).body(ApiResponse.success(message, data));
    }
    public static ResponseEntity<ApiResponse<String>> success(String message) {
        return ResponseEntity.ok(ApiResponse.success(message, message));
    }
    public static ResponseEntity<ApiResponse<Void>> noContent(String message) {
        return ResponseEntity.ok(ApiResponse.success(message, null));
    }
    public static <T> ResponseEntity<ApiResponse<T>> error(String message) {
        return ResponseEntity.status(500).body(ApiResponse.error(message));
    }
    public static <T> ResponseEntity<ApiResponse<T>> badRequest(String message) {
        return ResponseEntity.status(400).body(ApiResponse.error(message));
    }
}
