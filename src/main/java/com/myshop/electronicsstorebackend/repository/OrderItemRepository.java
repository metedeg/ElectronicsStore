package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.OrderItem;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.List;
public interface OrderItemRepository extends JpaRepository<OrderItem, Long> {
    @Query("SELECT oi.product.name, SUM(oi.quantity) as totalSold " +
            "FROM OrderItem oi GROUP BY oi.product.name ORDER BY totalSold DESC LIMIT 1")
    List<Object[]> findTopSellingProduct();
    @Query("SELECT COUNT(oi) > 0 FROM OrderItem oi " +
           "WHERE oi.product.id = :productId " +
           "AND oi.order.user.id = :userId " +
           "AND oi.order.status = :orderStatus")
    boolean existsByProductIdAndUserIdAndOrderStatus(
            @Param("productId") Long productId, 
            @Param("userId") Long userId, 
            @Param("orderStatus") OrderStatus orderStatus
    );
    @Query("SELECT oi FROM OrderItem oi " +
           "WHERE oi.product.id = :productId " +
           "AND oi.order.user.id = :userId")
    List<OrderItem> findByProductIdAndUserId(
            @Param("productId") Long productId, 
            @Param("userId") Long userId
    );
}
