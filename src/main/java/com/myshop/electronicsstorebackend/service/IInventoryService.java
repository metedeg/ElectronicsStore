package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.time.LocalDateTime;
import java.util.List;
public interface IInventoryService {
    InventoryMovementResponse updateStock(String userEmail, InventoryMovementRequest request);
    List<InventoryMovementResponse> getProductStockHistory(Long productId);
    Page<InventoryMovementResponse> getProductStockHistory(Long productId, Pageable pageable);
    List<InventoryMovementResponse> getAllMovements();
    Page<InventoryMovementResponse> getAllMovements(Pageable pageable);
    List<InventoryMovementResponse> getMovementsByDateRange(LocalDateTime startDate, LocalDateTime endDate);
    List<InventoryMovementResponse> getMovementsByType(String movementType);
    StockAlertResponse createStockAlert(String userEmail, StockAlertRequest request);
    List<StockAlertResponse> getActiveAlerts();
    Page<StockAlertResponse> getActiveAlerts(Pageable pageable);
    List<StockAlertResponse> getProductAlerts(Long productId);
    StockAlertResponse resolveAlert(String userEmail, Long alertId, String notes);
    StockAlertResponse ignoreAlert(String userEmail, Long alertId, String notes);
    void checkAndCreateLowStockAlerts();
    Long getActiveAlertsCount();
    InventoryDashboardResponse getDashboard();
    List<InventoryDashboardResponse.LowStockProductResponse> getLowStockProducts();
    List<InventoryDashboardResponse.LowStockProductResponse> getOutOfStockProducts();
    void bulkUpdateStock(String userEmail, List<InventoryMovementRequest> requests);
    void initializeProductStock(String userEmail, Long productId, Integer initialStock);
    void cleanupOldMovements(int daysToKeep);
}
