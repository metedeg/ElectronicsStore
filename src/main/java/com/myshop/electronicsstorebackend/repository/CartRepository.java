package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Repository
public interface CartRepository extends JpaRepository<Cart, Long> {
    Optional<Cart> findByUser(User user);
    Optional<Cart> findByUserId(Long userId);
    @Query("SELECT c FROM Cart c WHERE c.user.email = :userEmail")
    Optional<Cart> findByUserEmail(@Param("userEmail") String userEmail);
    @Query("SELECT c FROM Cart c WHERE c.user.id = :userId AND c.isActive = true")
    Optional<Cart> findByUserIdAndIsActiveTrue(@Param("userId") Long userId);
    @Query("SELECT c FROM Cart c WHERE c.user.email = :userEmail AND c.isActive = true")
    Optional<Cart> findActiveCartByUserEmail(@Param("userEmail") String userEmail);
    @Query("SELECT c FROM Cart c WHERE c.updatedAt < :cutoffDate AND c.isActive = true")
    List<Cart> findInactiveCartsOlderThan(@Param("cutoffDate") LocalDateTime cutoffDate);
    @Query("SELECT COUNT(c) FROM Cart c WHERE c.user.id = :userId AND c.isActive = true")
    Long countActiveCartsByUserId(@Param("userId") Long userId);
    boolean existsByUserIdAndIsActiveTrue(Long userId);
    void deleteByUserIdAndIsActiveFalse(Long userId);
    @Query("SELECT c FROM Cart c WHERE c.user.id = :userId AND c.isActive = true")
    Optional<Cart> findActiveCartByUserId(@Param("userId") Long userId);
}
