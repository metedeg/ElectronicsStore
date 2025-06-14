package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.OrderStatisticsResponse;
import com.myshop.electronicsstorebackend.dto.OrderRequest;
import com.myshop.electronicsstorebackend.dto.OrderResponse;
import com.myshop.electronicsstorebackend.dto.OrderStatusHistoryResponse;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import com.myshop.electronicsstorebackend.service.IOrderService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {
    private final IOrderService orderService;
    @PostMapping
    public ResponseEntity<ApiResponse<OrderResponse>> placeOrder(@RequestBody OrderRequest request, Principal principal) {
        OrderResponse response = orderService.placeOrder(request, principal.getName());
        return ResponseUtil.created("Order placed successfully", response);
    }
    @GetMapping("/my-orders")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getMyOrders(Principal principal) {
        List<OrderResponse> orders = orderService.getOrdersByUser(principal.getName());
        return ResponseUtil.success("Orders retrieved successfully", orders);
    }
    @GetMapping("/{orderId}")
    public ResponseEntity<ApiResponse<OrderResponse>> getOrderDetails(@PathVariable Long orderId, Principal principal) {
        OrderResponse order = orderService.getOrderById(orderId, principal.getName());
        return ResponseUtil.success("Order details retrieved successfully", order);
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/all")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getAllOrders() {
        List<OrderResponse> orders = orderService.getAllOrders();
        return ResponseUtil.success("All orders retrieved successfully", orders);
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/admin/filter")
    public ResponseEntity<ApiResponse<List<OrderResponse>>> getOrdersByStatus(@RequestParam String status) {
        List<OrderResponse> orders = orderService.getOrdersByStatus(status);
        return ResponseUtil.success("Orders filtered successfully", orders);
    }
    @GetMapping("/user/{userId}/total-spending")
    public ResponseEntity<ApiResponse<String>> getUserTotalSpending(
            @PathVariable Long userId,
            @RequestParam(required = false) String start,
            @RequestParam(required = false) String end) {
        if (start != null && end != null) {
            LocalDateTime startDate = LocalDateTime.parse(start, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            LocalDateTime endDate = LocalDateTime.parse(end, DateTimeFormatter.ISO_LOCAL_DATE_TIME);
            var total = orderService.getTotalSpendingByUserBetweenDates(userId, startDate, endDate);
            return ResponseUtil.success("Total spending calculated", "Total: $" + total);
        } else {
            var total = orderService.getTotalSpendingByUser(userId);
            return ResponseUtil.success("Total spending calculated", "Total: $" + total);
        }
    }
    @PatchMapping("/{orderId}/confirm-delivery")
    public ResponseEntity<ApiResponse<String>> confirmDelivery(@PathVariable Long orderId, Principal principal) {
        orderService.confirmDelivery(orderId, principal.getName());
        return ResponseUtil.success("Delivery confirmed successfully");
    }
    @PatchMapping("/{orderId}/update-status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<String>> updateOrderStatus(@PathVariable Long orderId, @RequestParam String status) {
        orderService.updateOrderStatus(orderId, status);
        return ResponseUtil.success("Order status updated successfully", "Status updated to: " + status);
    }
    @PatchMapping("/{orderId}/cancel")
    public ResponseEntity<ApiResponse<String>> cancelOrder(@PathVariable Long orderId, Principal principal) {
        orderService.cancelOrder(orderId, principal.getName());
        return ResponseUtil.success("Order cancelled successfully");
    }
    @PreAuthorize("hasRole('ADMIN')")
    @GetMapping("/orders/statistics")
    public ResponseEntity<ApiResponse<OrderStatisticsResponse>> getStatistics() {
        OrderStatisticsResponse stats = orderService.getOrderStatistics();
        return ResponseUtil.success("Statistics retrieved successfully", stats);
    }
    @GetMapping("/{orderId}/status-history")
    public ResponseEntity<ApiResponse<List<OrderStatusHistoryResponse>>> getOrderStatusHistory(@PathVariable Long orderId, Principal principal) {
        List<OrderStatusHistoryResponse> history = orderService.getOrderStatusHistory(orderId, principal.getName());
        return ResponseUtil.success("Order status history retrieved successfully", history);
    }
}
