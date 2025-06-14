package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Review;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface ReviewRepository extends JpaRepository<Review, Long> {
    @EntityGraph(attributePaths = {"user", "product"})
    List<Review> findByProductId(Long productId);
    @EntityGraph(attributePaths = {"user", "product"})
    List<Review> findByUserId(Long userId);
    @EntityGraph(attributePaths = {"user", "product"})
    Optional<Review> findById(Long id);
    boolean existsByProductIdAndUserId(Long productId, Long userId);
    Long countByProductId(Long productId);
}
