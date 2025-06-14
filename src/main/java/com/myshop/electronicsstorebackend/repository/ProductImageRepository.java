package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.ProductImage;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface ProductImageRepository extends JpaRepository<ProductImage, Long> {
    @EntityGraph(attributePaths = {"product"})
    List<ProductImage> findByProductOrderByDisplayOrderAsc(Product product);
    @EntityGraph(attributePaths = {"product"})
    List<ProductImage> findByProductIdOrderByDisplayOrderAsc(Long productId);
    @EntityGraph(attributePaths = {"product"})
    Optional<ProductImage> findByProductAndIsPrimaryTrue(Product product);
    @EntityGraph(attributePaths = {"product"})
    Optional<ProductImage> findByProductIdAndIsPrimaryTrue(Long productId);
    @Query("SELECT pi FROM ProductImage pi WHERE pi.product.id = :productId AND pi.isPrimary = true")
    Optional<ProductImage> findPrimaryImageByProductId(@Param("productId") Long productId);
    @Query("SELECT COUNT(pi) FROM ProductImage pi WHERE pi.product.id = :productId")
    Long countByProductId(@Param("productId") Long productId);
    void deleteByProductId(Long productId);
    boolean existsByProductIdAndIsPrimaryTrue(Long productId);
}
