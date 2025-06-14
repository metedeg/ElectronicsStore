package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.ProductDiscount;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Repository
public interface ProductDiscountRepository extends JpaRepository<ProductDiscount, Long> {
    @Query("SELECT pd FROM ProductDiscount pd WHERE pd.product = :product " +
           "AND pd.isActive = true " +
           "AND pd.startDate <= :now " +
           "AND (pd.endDate IS NULL OR pd.endDate >= :now)")
    Optional<ProductDiscount> findActiveDiscountByProduct(@Param("product") Product product, 
                                                         @Param("now") LocalDateTime now);
    @Query("SELECT pd FROM ProductDiscount pd WHERE pd.product.id = :productId " +
           "AND pd.isActive = true " +
           "AND pd.startDate <= :now " +
           "AND (pd.endDate IS NULL OR pd.endDate >= :now)")
    Optional<ProductDiscount> findActiveDiscountByProductId(@Param("productId") Long productId, 
                                                          @Param("now") LocalDateTime now);
    List<ProductDiscount> findByProductOrderByCreatedAtDesc(Product product);
    @Query("SELECT pd FROM ProductDiscount pd WHERE pd.isActive = true " +
           "AND pd.startDate <= :now " +
           "AND (pd.endDate IS NULL OR pd.endDate >= :now)")
    List<ProductDiscount> findAllActiveDiscounts(@Param("now") LocalDateTime now);
    @Query("SELECT pd FROM ProductDiscount pd WHERE pd.isActive = true " +
           "AND pd.endDate IS NOT NULL AND pd.endDate < :now")
    List<ProductDiscount> findExpiredActiveDiscounts(@Param("now") LocalDateTime now);
    @Query("SELECT pd FROM ProductDiscount pd WHERE pd.isActive = true " +
           "AND pd.startDate > :now")
    List<ProductDiscount> findUpcomingDiscounts(@Param("now") LocalDateTime now);
    @Query("SELECT COUNT(pd) > 0 FROM ProductDiscount pd WHERE pd.product.id = :productId " +
           "AND pd.isActive = true " +
           "AND pd.startDate <= :now " +
           "AND (pd.endDate IS NULL OR pd.endDate >= :now)")
    boolean hasActiveDiscount(@Param("productId") Long productId, @Param("now") LocalDateTime now);
    List<ProductDiscount> findByCreatedByOrderByCreatedAtDesc(String createdBy);
    @Query("SELECT pd FROM ProductDiscount pd WHERE " +
           "pd.startDate >= :startDate AND pd.startDate <= :endDate " +
           "ORDER BY pd.startDate DESC")
    List<ProductDiscount> findDiscountsInDateRange(@Param("startDate") LocalDateTime startDate,
                                                  @Param("endDate") LocalDateTime endDate);
}
