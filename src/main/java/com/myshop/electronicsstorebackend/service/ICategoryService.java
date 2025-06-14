package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.CategoryRequest;
import com.myshop.electronicsstorebackend.dto.CategoryResponse;
import java.util.List;
public interface ICategoryService {
    CategoryResponse createCategory(CategoryRequest request);
    List<CategoryResponse> getAllCategories();
    CategoryResponse getCategoryById(Long id);
    CategoryResponse updateCategory(Long id, CategoryRequest request);
    void deleteCategory(Long id);
}
