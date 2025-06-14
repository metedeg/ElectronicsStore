package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.entity.Product;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
@Repository
public interface InventoryMovementRepository extends JpaRepository<InventoryMovement, Long> {
    @EntityGraph(attributePaths = {"product", "createdBy"})
    List<InventoryMovement> findByProductOrderByCreatedAtDesc(Product product);
    @EntityGraph(attributePaths = {"product", "createdBy"})
    Page<InventoryMovement> findByProductOrderByCreatedAtDesc(Product product, Pageable pageable);
    @EntityGraph(attributePaths = {"product", "createdBy"})
    List<InventoryMovement> findByProductIdOrderByCreatedAtDesc(Long productId);
    @EntityGraph(attributePaths = {"product", "createdBy"})
    Page<InventoryMovement> findByProductIdOrderByCreatedAtDesc(Long productId, Pageable pageable);
    @EntityGraph(attributePaths = {"product", "createdBy"})
    List<InventoryMovement> findByMovementTypeOrderByCreatedAtDesc(InventoryMovement.MovementType movementType);
    @EntityGraph(attributePaths = {"product", "createdBy"})
    Page<InventoryMovement> findByMovementTypeOrderByCreatedAtDesc(InventoryMovement.MovementType movementType, Pageable pageable);
    @Query("SELECT im FROM InventoryMovement im WHERE im.createdAt BETWEEN :startDate AND :endDate ORDER BY im.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "createdBy"})
    List<InventoryMovement> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                          @Param("endDate") LocalDateTime endDate);
    @Query("SELECT im FROM InventoryMovement im WHERE im.createdAt BETWEEN :startDate AND :endDate ORDER BY im.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "createdBy"})
    Page<InventoryMovement> findByDateRange(@Param("startDate") LocalDateTime startDate, 
                                          @Param("endDate") LocalDateTime endDate, 
                                          Pageable pageable);
    @Query("SELECT im FROM InventoryMovement im WHERE im.product.id = :productId AND im.createdAt BETWEEN :startDate AND :endDate ORDER BY im.createdAt DESC")
    @EntityGraph(attributePaths = {"product", "createdBy"})
    List<InventoryMovement> findByProductAndDateRange(@Param("productId") Long productId,
                                                     @Param("startDate") LocalDateTime startDate,
                                                     @Param("endDate") LocalDateTime endDate);
    @Query("SELECT SUM(im.quantity) FROM InventoryMovement im WHERE im.product.id = :productId AND im.movementType = :movementType AND im.createdAt BETWEEN :startDate AND :endDate")
    Integer getTotalQuantityByProductAndTypeAndDateRange(@Param("productId") Long productId,
                                                        @Param("movementType") InventoryMovement.MovementType movementType,
                                                        @Param("startDate") LocalDateTime startDate,
                                                        @Param("endDate") LocalDateTime endDate);
    @Query("SELECT COUNT(im) FROM InventoryMovement im WHERE im.createdBy.id = :userId")
    Long countByCreatedBy(@Param("userId") Long userId);
    @Query("SELECT im FROM InventoryMovement im WHERE im.reference = :reference")
    @EntityGraph(attributePaths = {"product", "createdBy"})
    List<InventoryMovement> findByReference(@Param("reference") String reference);
}
