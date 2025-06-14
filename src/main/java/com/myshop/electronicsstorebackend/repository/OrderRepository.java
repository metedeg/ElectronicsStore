package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Order;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import com.myshop.electronicsstorebackend.dto.OrderSummaryProjection;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items", "items.product", "coupon"})
    Optional<Order> findById(Long id);
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items", "coupon"})
    List<Order> findAll();
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items", "coupon"})
    List<Order> findAllByOrderByOrderDateDesc();
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items", "coupon"})
    List<Order> findByStatusOrderByOrderDateDesc(OrderStatus status);
    @Query("SELECT o FROM Order o JOIN o.user u WHERE " +
           "(LOWER(CONCAT(u.firstName, ' ', u.lastName)) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "LOWER(u.email) LIKE LOWER(CONCAT('%', :search, '%')) OR " +
           "CAST(o.id AS string) LIKE CONCAT('%', :search, '%')) " +
           "ORDER BY o.orderDate DESC")
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items", "coupon"})
    List<Order> searchOrdersOrderByOrderDateDesc(@Param("search") String search);
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items"})
    List<Order> findByUser(User user);
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items"})
    List<Order> findByUserOrderByOrderDateDesc(User user);
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items"})
    List<Order> findByStatus(OrderStatus status);
    @EntityGraph(attributePaths = {"user", "shippingAddress", "payment", "items"})
    List<Order> findByUserId(Long userId);
    List<Order> findByUserIdAndOrderDateBetween(Long userId, LocalDateTime start, LocalDateTime end);
    @Query("SELECT o.id as id, o.orderDate as orderDate, o.status as status, " +
           "o.totalAmount as totalAmount, u.email as userEmail, " +
           "CONCAT(u.firstName, ' ', u.lastName) as userFullName " +
           "FROM Order o LEFT JOIN o.user u")
    List<OrderSummaryProjection> findAllOrderSummaries();
    @Query("SELECT o.id as id, o.orderDate as orderDate, o.status as status, " +
           "o.totalAmount as totalAmount, u.email as userEmail, " +
           "CONCAT(u.firstName, ' ', u.lastName) as userFullName " +
           "FROM Order o LEFT JOIN o.user u WHERE o.status = :status")
    List<OrderSummaryProjection> findOrderSummariesByStatus(@Param("status") OrderStatus status);
}
