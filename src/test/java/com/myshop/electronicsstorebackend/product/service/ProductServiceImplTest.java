package com.myshop.electronicsstorebackend.product.service;
import com.myshop.electronicsstorebackend.entity.Brand;
import com.myshop.electronicsstorebackend.entity.Category;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.dto.ProductRequest;
import com.myshop.electronicsstorebackend.dto.ProductResponse;
import com.myshop.electronicsstorebackend.mapper.ProductMapper;
import com.myshop.electronicsstorebackend.service.ProductServiceImpl;
import com.myshop.electronicsstorebackend.repository.BrandRepository;
import com.myshop.electronicsstorebackend.repository.CategoryRepository;
import com.myshop.electronicsstorebackend.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Sort;
import java.math.BigDecimal;
import java.util.Arrays;
import java.util.List;
import java.util.Optional;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.*;
@ExtendWith(MockitoExtension.class)
@DisplayName("ProductService Unit Tests")
class ProductServiceImplTest {
    @Mock
    private ProductRepository productRepository;
    @Mock
    private CategoryRepository categoryRepository;
    @Mock
    private BrandRepository brandRepository;
    @Mock
    private ProductMapper productMapper;
    @InjectMocks
    private ProductServiceImpl productService;
    private Product testProduct;
    private ProductRequest testProductRequest;
    private ProductResponse testProductResponse;
    private Category testCategory;
    private Brand testBrand;
    @BeforeEach
    void setUp() {
        testCategory = Category.builder()
                .id(1L)
                .name("Electronics")
                .build();
        testBrand = Brand.builder()
                .id(1L)
                .name("Samsung")
                .build();
        testProduct = Product.builder()
                .id(1L)
                .name("Samsung Galaxy S21")
                .description("Latest smartphone")
                .price(BigDecimal.valueOf(999.99))
                .stock(10)
                .imageUrl("image.jpg")
                .category(testCategory)
                .brand(testBrand)
                .build();
        testProductRequest = new ProductRequest(
                "Samsung Galaxy S21",
                "Latest smartphone",
                BigDecimal.valueOf(999.99),
                10,
                "image.jpg",
                1L,
                1L
        );
        testProductResponse = new ProductResponse(
                1L,
                "Samsung Galaxy S21",
                "Latest smartphone",
                BigDecimal.valueOf(999.99),
                BigDecimal.valueOf(999.99), // discountedPrice
                false, // hasDiscount
                BigDecimal.ZERO, // discountPercentage
                10,
                "image.jpg",
                "Electronics",
                "Samsung"
        );
    }
    @Test
    @DisplayName("Should create product successfully")
    void shouldCreateProductSuccessfully() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(testCategory));
        when(brandRepository.findById(1L)).thenReturn(Optional.of(testBrand));
        when(productRepository.save(any(Product.class))).thenReturn(testProduct);
        when(productMapper.toProductResponse(testProduct)).thenReturn(testProductResponse);
        ProductResponse result = productService.createProduct(testProductRequest);
        assertThat(result).isNotNull();
        assertThat(result.name()).isEqualTo("Samsung Galaxy S21");
        assertThat(result.price()).isEqualTo(BigDecimal.valueOf(999.99));
        verify(categoryRepository).findById(1L);
        verify(brandRepository).findById(1L);
        verify(productRepository).save(any(Product.class));
        verify(productMapper).toProductResponse(testProduct);
    }
    @Test
    @DisplayName("Should throw exception when category not found")
    void shouldThrowExceptionWhenCategoryNotFound() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> productService.createProduct(testProductRequest))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Category not found");
        verify(categoryRepository).findById(1L);
        verify(brandRepository, never()).findById(anyLong());
        verify(productRepository, never()).save(any());
    }
    @Test
    @DisplayName("Should throw exception when brand not found")
    void shouldThrowExceptionWhenBrandNotFound() {
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(testCategory));
        when(brandRepository.findById(1L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> productService.createProduct(testProductRequest))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Brand not found");
        verify(categoryRepository).findById(1L);
        verify(brandRepository).findById(1L);
        verify(productRepository, never()).save(any());
    }
    @Test
    @DisplayName("Should get all products successfully")
    void shouldGetAllProductsSuccessfully() {
        List<Product> products = Arrays.asList(testProduct);
        List<ProductResponse> expectedResponses = Arrays.asList(testProductResponse);
        when(productRepository.findAll()).thenReturn(products);
        when(productMapper.toProductResponseList(products)).thenReturn(expectedResponses);
        List<ProductResponse> result = productService.getAllProducts();
        assertThat(result).hasSize(1);
        assertThat(result.get(0).name()).isEqualTo("Samsung Galaxy S21");
        verify(productRepository).findAll();
        verify(productMapper).toProductResponseList(products);
    }
    @Test
    @DisplayName("Should get product by id successfully")
    void shouldGetProductByIdSuccessfully() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        when(productMapper.toProductResponse(testProduct)).thenReturn(testProductResponse);
        ProductResponse result = productService.getProductById(1L);
        assertThat(result).isNotNull();
        assertThat(result.name()).isEqualTo("Samsung Galaxy S21");
        verify(productRepository).findById(1L);
        verify(productMapper).toProductResponse(testProduct);
    }
    @Test
    @DisplayName("Should throw exception when product not found by id")
    void shouldThrowExceptionWhenProductNotFoundById() {
        when(productRepository.findById(1L)).thenReturn(Optional.empty());
        assertThatThrownBy(() -> productService.getProductById(1L))
                .isInstanceOf(RuntimeException.class)
                .hasMessage("Product not found");
        verify(productRepository).findById(1L);
        verify(productMapper, never()).toProductResponse(any());
    }
    @Test
    @DisplayName("Should delete product successfully")
    void shouldDeleteProductSuccessfully() {
        when(productRepository.findById(1L)).thenReturn(Optional.of(testProduct));
        productService.deleteProduct(1L);
        verify(productRepository).findById(1L);
        verify(productRepository).deleteById(1L);
    }
    @Test
    @DisplayName("Should get low stock products successfully")
    void shouldGetLowStockProductsSuccessfully() {
        List<Product> products = Arrays.asList(testProduct);
        List<ProductResponse> expectedResponses = Arrays.asList(testProductResponse);
        when(productRepository.findLowStockProducts()).thenReturn(products);
        when(productMapper.toProductResponseList(products)).thenReturn(expectedResponses);
        List<ProductResponse> result = productService.getLowStockProducts();
        assertThat(result).hasSize(1);
        verify(productRepository).findLowStockProducts();
        verify(productMapper).toProductResponseList(products);
    }
    @Test
    @DisplayName("Should search and sort products successfully")
    void shouldSearchAndSortProductsSuccessfully() {
        List<Product> products = Arrays.asList(testProduct);
        List<ProductResponse> expectedResponses = Arrays.asList(testProductResponse);
        when(productRepository.findAll()).thenReturn(products);
        when(productMapper.toProductResponseList(products)).thenReturn(expectedResponses);
        List<ProductResponse> result = productService.searchAndSort("Samsung", "lowToHigh");
        assertThat(result).hasSize(1);
        assertThat(result.get(0).name()).isEqualTo("Samsung Galaxy S21");
        verify(productRepository).findAll();
        verify(productMapper).toProductResponseList(products);
    }
    @Test
    @DisplayName("Should get products by category successfully")
    void shouldGetProductsByCategorySuccessfully() {
        List<Product> products = Arrays.asList(testProduct);
        List<ProductResponse> expectedResponses = Arrays.asList(testProductResponse);
        when(categoryRepository.findById(1L)).thenReturn(Optional.of(testCategory));
        when(productRepository.findByCategory(testCategory)).thenReturn(products);
        when(productMapper.toProductResponseList(products)).thenReturn(expectedResponses);
        List<ProductResponse> result = productService.getProductsByCategory(1L);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).categoryName()).isEqualTo("Electronics");
        verify(categoryRepository).findById(1L);
        verify(productRepository).findByCategory(testCategory);
        verify(productMapper).toProductResponseList(products);
    }
    @Test
    @DisplayName("Should get products by brand successfully")
    void shouldGetProductsByBrandSuccessfully() {
        List<Product> products = Arrays.asList(testProduct);
        List<ProductResponse> expectedResponses = Arrays.asList(testProductResponse);
        when(brandRepository.findById(1L)).thenReturn(Optional.of(testBrand));
        when(productRepository.findByBrand(testBrand)).thenReturn(products);
        when(productMapper.toProductResponseList(products)).thenReturn(expectedResponses);
        List<ProductResponse> result = productService.getProductsByBrand(1L);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).brandName()).isEqualTo("Samsung");
        verify(brandRepository).findById(1L);
        verify(productRepository).findByBrand(testBrand);
        verify(productMapper).toProductResponseList(products);
    }
}
