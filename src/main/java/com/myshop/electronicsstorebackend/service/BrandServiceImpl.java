package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.BrandRequest;
import com.myshop.electronicsstorebackend.dto.BrandResponse;
import com.myshop.electronicsstorebackend.entity.Brand;
import com.myshop.electronicsstorebackend.repository.BrandRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.stream.Collectors;
@Service
@RequiredArgsConstructor
public class BrandServiceImpl implements IBrandService {
    private final BrandRepository brandRepository;
    @Override
    public BrandResponse createBrand(BrandRequest request) {
        Brand brand = Brand.builder()
                .name(request.getName())
                .description(request.getDescription())
                .build();
        brand = brandRepository.save(brand);
        return mapToResponse(brand);
    }
    @Override
    public List<BrandResponse> getAllBrands() {
        return brandRepository.findAll()
                .stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }
    @Override
    public BrandResponse getBrandById(Long id) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Brand not found with id: " + id));
        return mapToResponse(brand);
    }
    @Override
    public BrandResponse updateBrand(Long id, BrandRequest request) {
        Brand brand = brandRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Brand not found with id: " + id));
        brand.setName(request.getName());
        brand.setDescription(request.getDescription());
        Brand updated = brandRepository.save(brand);
        return mapToResponse(updated);
    }
    @Override
    public void deleteBrand(Long id) {
        if (!brandRepository.existsById(id)) {
            throw new IllegalArgumentException("Brand not found with id: " + id);
        }
        brandRepository.deleteById(id);
    }
    private BrandResponse mapToResponse(Brand brand) {
        return BrandResponse.builder()
                .id(brand.getId())
                .name(brand.getName())
                .description(brand.getDescription())
                .build();
    }
}
