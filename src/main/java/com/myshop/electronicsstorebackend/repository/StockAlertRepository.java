package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.StockAlert;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Repository
public interface StockAlertRepository extends JpaRepository<StockAlert, Long> {
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    List<StockAlert> findByStatusOrderByCreatedAtDesc(StockAlert.AlertStatus status);
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    Page<StockAlert> findByStatusOrderByCreatedAtDesc(StockAlert.AlertStatus status, Pageable pageable);
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    List<StockAlert> findByProductIdOrderByCreatedAtDesc(Long productId);
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    Optional<StockAlert> findByProductIdAndStatus(Long productId, StockAlert.AlertStatus status);
    @Query("SELECT sa FROM StockAlert sa WHERE sa.status = 'ACTIVE' ORDER BY sa.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    List<StockAlert> findActiveAlerts();
    @Query("SELECT sa FROM StockAlert sa WHERE sa.status = 'ACTIVE' ORDER BY sa.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    Page<StockAlert> findActiveAlerts(Pageable pageable);
    @Query("SELECT COUNT(sa) FROM StockAlert sa WHERE sa.status = 'ACTIVE'")
    Long countActiveAlerts();
    @Query("SELECT sa FROM StockAlert sa WHERE sa.createdAt BETWEEN :startDate AND :endDate ORDER BY sa.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    List<StockAlert> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                   @Param("endDate") LocalDateTime endDate);
    @Query("SELECT sa FROM StockAlert sa WHERE sa.product.category.id = :categoryId AND sa.status = 'ACTIVE' ORDER BY sa.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    List<StockAlert> findActiveByCategoryId(@Param("categoryId") Long categoryId);
    @Query("SELECT sa FROM StockAlert sa WHERE sa.product.brand.id = :brandId AND sa.status = 'ACTIVE' ORDER BY sa.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "resolvedBy"})
    List<StockAlert> findActiveByBrandId(@Param("brandId") Long brandId);
    @Query("SELECT COUNT(sa) FROM StockAlert sa WHERE sa.resolvedBy.id = :userId")
    Long countByResolvedBy(@Param("userId") Long userId);
    boolean existsByProductIdAndStatus(Long productId, StockAlert.AlertStatus status);
    void deleteByProductIdAndStatus(Long productId, StockAlert.AlertStatus status);
}
