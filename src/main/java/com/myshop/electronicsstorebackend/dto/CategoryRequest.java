package com.myshop.electronicsstorebackend.dto;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Data;
@Data
public class CategoryRequest {
    @Schema(example = "Laptop")
    private String name;
    @Schema(example = "Electronic devices for computing")
    private String description;
    @Schema(description = "Parent category ID (null for root)", example = "null", nullable = true)
    private Long parentCategoryId;
    public String getName() {
        return name;
    }
    public void setName(String name) {
        this.name = name;
    }
    public Long getParentCategoryId() {
        return parentCategoryId;
    }
    public void setParentCategoryId(Long parentCategoryId) {
        this.parentCategoryId = parentCategoryId;
    }
}
