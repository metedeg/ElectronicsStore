package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
public interface IOrderService {
    OrderResponse placeOrder(OrderRequest request, String userEmail);
    List<OrderResponse> getOrdersByUser(String userEmail);
    OrderResponse getOrderById(Long orderId, String userEmail);
    List<OrderResponse> getAllOrders();
    List<OrderResponse> getAllOrdersSortedByDate();
    List<OrderResponse> getOrdersByStatus(String status);
    List<OrderResponse> searchOrders(String searchTerm);
    BigDecimal getTotalSpendingByUser(Long userId);
    BigDecimal getTotalSpendingByUserBetweenDates(Long userId, LocalDateTime start, LocalDateTime end);
    void cancelOrder(Long orderId, String userEmail);
    void confirmDelivery(Long orderId, String userEmail);
    void updateOrderStatus(Long orderId, String status);
    OrderStatisticsResponse getOrderStatistics();
    List<OrderStatusHistoryResponse> getOrderStatusHistory(Long orderId, String userEmail);
}
