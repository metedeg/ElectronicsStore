package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Product;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.entity.Wishlist;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, Long> {
    @EntityGraph(attributePaths = {"user", "product", "product.category", "product.brand"})
    List<Wishlist> findByUser(User user);
    Optional<Wishlist> findByUserAndProduct(User user, Product product);
    void deleteByUserAndProduct(User user, Product product);
    void deleteByUser(User user);
    Long countByUser(User user);
}
