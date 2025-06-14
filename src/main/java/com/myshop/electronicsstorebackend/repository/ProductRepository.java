package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Brand;
import com.myshop.electronicsstorebackend.entity.Category;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.dto.ProductSummaryProjection;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface ProductRepository extends JpaRepository<Product, Long> {
    @EntityGraph(attributePaths = {"category", "brand"})
    Optional<Product> findById(Long id);
    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findAll();
    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findByNameContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrBrand_NameContainingIgnoreCaseOrCategory_NameContainingIgnoreCase(
            String name, String description, String brand, String category, org.springframework.data.domain.Sort sort);
    @Query("SELECT p FROM Product p WHERE p.stock < 5")
    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findLowStockProducts();
    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findByCategory(Category category);
    @EntityGraph(attributePaths = {"category", "brand"})
    List<Product> findByBrand(Brand brand);
    @Query("SELECT p.id as id, p.name as name, p.price as price, p.stock as stock, " +
           "c.name as categoryName, b.name as brandName " +
           "FROM Product p LEFT JOIN p.category c LEFT JOIN p.brand b")
    List<ProductSummaryProjection> findAllProductSummaries();
    @Query("SELECT p.id as id, p.name as name, p.price as price, p.stock as stock, " +
           "c.name as categoryName, b.name as brandName " +
           "FROM Product p LEFT JOIN p.category c LEFT JOIN p.brand b " +
           "WHERE p.stock < 5")
    List<ProductSummaryProjection> findLowStockProductSummaries();
}
