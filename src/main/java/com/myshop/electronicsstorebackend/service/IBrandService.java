package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.BrandRequest;
import com.myshop.electronicsstorebackend.dto.BrandResponse;
import java.util.List;
public interface IBrandService {
    BrandResponse createBrand(BrandRequest request);
    List<BrandResponse> getAllBrands();
    BrandResponse getBrandById(Long id);
    BrandResponse updateBrand(Long id, BrandRequest request);
    void deleteBrand(Long id);
}
