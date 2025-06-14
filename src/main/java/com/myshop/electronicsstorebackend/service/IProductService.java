package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ProductRequest;
import com.myshop.electronicsstorebackend.dto.ProductResponse;
import java.util.List;
public interface IProductService {
    ProductResponse createProduct(ProductRequest request);
    List<ProductResponse> getAllProducts();
    ProductResponse getProductById(Long id);
    ProductResponse updateProduct(Long id, ProductRequest request);
    void deleteProduct(Long id);
    List<ProductResponse> getLowStockProducts();
    List<ProductResponse> searchAndSort(String query, String sortType);
    List<ProductResponse> getProductsByCategory(Long categoryId);
    List<ProductResponse> getProductsByBrand(Long brandId);
}
