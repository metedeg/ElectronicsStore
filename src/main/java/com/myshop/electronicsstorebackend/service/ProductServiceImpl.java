package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.ProductRequest;
import com.myshop.electronicsstorebackend.dto.ProductResponse;
import com.myshop.electronicsstorebackend.entity.*;
import com.myshop.electronicsstorebackend.mapper.ProductMapper;
import com.myshop.electronicsstorebackend.service.IProductService;
import com.myshop.electronicsstorebackend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;
import java.time.LocalDateTime;
import java.util.List;
@Service
@RequiredArgsConstructor
@Slf4j
public class ProductServiceImpl implements IProductService {
    private final ProductRepository productRepository;
    private final CategoryRepository categoryRepository;
    private final BrandRepository brandRepository;
    private final UserRepository userRepository;
    private final InventoryMovementRepository inventoryMovementRepository;
    private final ProductMapper productMapper;
    @Override
    @Transactional
    public ProductResponse createProduct(ProductRequest request) {
        Category category = categoryRepository.findById(request.categoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));
        Brand brand = brandRepository.findById(request.brandId())
                .orElseThrow(() -> new RuntimeException("Brand not found"));
        Product product = Product.builder()
                .name(request.name())
                .description(request.description())
                .price(request.price())
                .stock(request.stock())
                .imageUrl(request.imageUrl())
                .category(category)
                .brand(brand)
                .build();
        Product savedProduct = productRepository.save(product);
        return productMapper.toProductResponse(savedProduct);
    }
    @Override
    public List<ProductResponse> getAllProducts() {
        List<Product> products = productRepository.findAll();
        return productMapper.toProductResponseList(products);
    }
    @Override
    public ProductResponse getProductById(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        return productMapper.toProductResponse(product);
    }
    @Override
    @Transactional
    public ProductResponse updateProduct(Long id, ProductRequest request) {
        Product existingProduct = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        int oldStock = existingProduct.getStock();
        existingProduct.setName(request.name());
        existingProduct.setDescription(request.description());
        existingProduct.setPrice(request.price());
        existingProduct.setStock(request.stock());
        existingProduct.setImageUrl(request.imageUrl());
        if (request.categoryId() != null) {
            Category category = categoryRepository.findById(request.categoryId())
                    .orElseThrow(() -> new RuntimeException("Category not found"));
            existingProduct.setCategory(category);
        }
        if (request.brandId() != null) {
            Brand brand = brandRepository.findById(request.brandId())
                    .orElseThrow(() -> new RuntimeException("Brand not found"));
            existingProduct.setBrand(brand);
        }
        Product updatedProduct = productRepository.save(existingProduct);
        if (oldStock != request.stock()) {
            createAdminInventoryMovement(updatedProduct, oldStock, request.stock());
        }
        return productMapper.toProductResponse(updatedProduct);
    }
    @Override
    @Transactional
    public void deleteProduct(Long id) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        productRepository.deleteById(id);
    }
    @Override
    public List<ProductResponse> getLowStockProducts() {
        List<Product> lowStockProducts = productRepository.findLowStockProducts();
        return productMapper.toProductResponseList(lowStockProducts);
    }
    @Override
    public List<ProductResponse> searchAndSort(String query, String sortType) {
        List<Product> products = productRepository.findAll(); // Simplified for now
        return productMapper.toProductResponseList(products);
    }
    @Override
    public List<ProductResponse> getProductsByCategory(Long categoryId) {
        Category category = categoryRepository.findById(categoryId)
                .orElseThrow(() -> new RuntimeException("Category not found"));
        List<Product> products = productRepository.findByCategory(category);
        return productMapper.toProductResponseList(products);
    }
    @Override
    public List<ProductResponse> getProductsByBrand(Long brandId) {
        Brand brand = brandRepository.findById(brandId)
                .orElseThrow(() -> new RuntimeException("Brand not found"));
        List<Product> products = productRepository.findByBrand(brand);
        return productMapper.toProductResponseList(products);
    }
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    private void createAdminInventoryMovement(Product product, int oldStock, int newStock) {
        try {
            User systemUser = userRepository.findByEmail("system@millerstore.com")
                    .orElse(null); // If no system user, proceed without user reference
            int adjustmentQuantity = newStock - oldStock;
            String reason = String.format("Admin stock adjustment: %d -> %d (%+d)", 
                    oldStock, newStock, adjustmentQuantity);
            InventoryMovement movement = InventoryMovement.builder()
                    .product(product)
                    .movementType(InventoryMovement.MovementType.ADJUSTMENT)
                    .quantity(Math.abs(adjustmentQuantity)) // Store absolute value
                    .previousStock(oldStock)
                    .newStock(newStock)
                    .reason(reason)
                    .reference("ADMIN-UPDATE-" + product.getId())
                    .createdBy(systemUser)
                    .createdAt(LocalDateTime.now())
                    .build();
            inventoryMovementRepository.save(movement);
            log.info("Admin inventory movement created for product {}: ADJUSTMENT ({} -> {})",
                    product.getId(), oldStock, newStock);
        } catch (Exception e) {
            log.warn("Failed to create admin inventory movement for product {}: {}", 
                    product.getId(), e.getMessage());
        }
    }
}
