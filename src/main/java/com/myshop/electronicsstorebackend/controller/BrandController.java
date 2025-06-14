package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.BrandRequest;
import com.myshop.electronicsstorebackend.dto.BrandResponse;
import com.myshop.electronicsstorebackend.service.IBrandService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
@RestController
@RequestMapping("/api/brands")
@RequiredArgsConstructor
public class BrandController {
    private final IBrandService brandService;
    @PostMapping
    public ResponseEntity<ApiResponse<BrandResponse>> createBrand(@RequestBody BrandRequest request) {
        BrandResponse brand = brandService.createBrand(request);
        return ResponseUtil.created("Brand created successfully", brand);
    }
    @GetMapping
    public ResponseEntity<ApiResponse<List<BrandResponse>>> getAllBrands() {
        List<BrandResponse> brands = brandService.getAllBrands();
        return ResponseUtil.success("Brands retrieved successfully", brands);
    }
}
