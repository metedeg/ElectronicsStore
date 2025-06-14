package com.myshop.electronicsstorebackend.dto;
import lombok.Builder;
import lombok.Data;
@Data
@Builder
public class BrandResponse {
    private Long id;
    private String name;
    private String description;
}
