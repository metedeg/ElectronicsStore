package com.myshop.electronicsstorebackend.dto;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
@Data
@AllArgsConstructor
@NoArgsConstructor
public class ApiResponse<T> {
    private String result; // "SUCCESS" or "ERROR"
    private String message;
    private T data;
    public static <T> ApiResponse<T> success(String message, T data) {
        return new ApiResponse<T>("SUCCESS", message, data);
    }
    public static <T> ApiResponse<T> error(String message) {
        return new ApiResponse<T>("ERROR", message, null);
    }
}
