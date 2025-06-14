package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Order;
import com.myshop.electronicsstorebackend.entity.OrderStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface OrderStatusHistoryRepository extends JpaRepository<OrderStatusHistory, Long> {
    List<OrderStatusHistory> findByOrderOrderByUpdatedAtAsc(Order order);
    List<OrderStatusHistory> findByOrderOrderByUpdatedAtDesc(Order order);
}
