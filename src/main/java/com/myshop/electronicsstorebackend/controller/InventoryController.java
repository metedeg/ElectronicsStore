package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.*;
import com.myshop.electronicsstorebackend.entity.InventoryMovement;
import com.myshop.electronicsstorebackend.service.IInventoryService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
@RestController
@RequestMapping("/api/admin/inventory")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class InventoryController {
    private final IInventoryService inventoryService;
    @GetMapping("/dashboard")
    public ResponseEntity<ApiResponse<InventoryDashboardResponse>> getDashboard() {
        try {
            InventoryDashboardResponse response = inventoryService.getDashboard();
            return ResponseUtil.success("Inventory dashboard retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve inventory dashboard: " + e.getMessage());
        }
    }
    @PostMapping("/stock/update")
    public ResponseEntity<ApiResponse<InventoryMovementResponse>> updateStock(
            @RequestBody InventoryMovementRequest request,
            Principal principal) {
        try {
            InventoryMovementResponse response = inventoryService.updateStock(principal.getName(), request);
            return ResponseUtil.success("Stock updated successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to update stock: " + e.getMessage());
        }
    }
    @PostMapping("/stock/bulk-update")
    public ResponseEntity<ApiResponse<Void>> bulkUpdateStock(
            @RequestBody List<InventoryMovementRequest> requests,
            Principal principal) {
        try {
            inventoryService.bulkUpdateStock(principal.getName(), requests);
            return ResponseUtil.success("Bulk stock update completed successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to bulk update stock: " + e.getMessage());
        }
    }
    @PostMapping("/stock/initialize/{productId}")
    public ResponseEntity<ApiResponse<Void>> initializeProductStock(
            @PathVariable Long productId,
            @RequestParam Integer initialStock,
            Principal principal) {
        try {
            inventoryService.initializeProductStock(principal.getName(), productId, initialStock);
            return ResponseUtil.success("Product stock initialized successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to initialize product stock: " + e.getMessage());
        }
    }
    @GetMapping("/movements")
    public ResponseEntity<ApiResponse<Page<InventoryMovementResponse>>> getAllMovements(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InventoryMovementResponse> response = inventoryService.getAllMovements(pageable);
            return ResponseUtil.success("Inventory movements retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve inventory movements: " + e.getMessage());
        }
    }
    @GetMapping("/movements/product/{productId}")
    public ResponseEntity<ApiResponse<Page<InventoryMovementResponse>>> getProductStockHistory(
            @PathVariable Long productId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<InventoryMovementResponse> response = inventoryService.getProductStockHistory(productId, pageable);
            return ResponseUtil.success("Product stock history retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve product stock history: " + e.getMessage());
        }
    }
    @GetMapping("/movements/type/{movementType}")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>> getMovementsByType(
            @PathVariable String movementType) {
        try {
            List<InventoryMovementResponse> response = inventoryService.getMovementsByType(movementType);
            return ResponseUtil.success("Movements by type retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve movements by type: " + e.getMessage());
        }
    }
    @GetMapping("/movements/date-range")
    public ResponseEntity<ApiResponse<List<InventoryMovementResponse>>> getMovementsByDateRange(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime startDate,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime endDate) {
        try {
            List<InventoryMovementResponse> response = inventoryService.getMovementsByDateRange(startDate, endDate);
            return ResponseUtil.success("Movements by date range retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve movements by date range: " + e.getMessage());
        }
    }
    @GetMapping("/alerts")
    public ResponseEntity<ApiResponse<Page<StockAlertResponse>>> getActiveAlerts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            Pageable pageable = PageRequest.of(page, size);
            Page<StockAlertResponse> response = inventoryService.getActiveAlerts(pageable);
            return ResponseUtil.success("Active alerts retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve active alerts: " + e.getMessage());
        }
    }
    @GetMapping("/alerts/count")
    public ResponseEntity<ApiResponse<Long>> getActiveAlertsCount() {
        try {
            Long count = inventoryService.getActiveAlertsCount();
            return ResponseUtil.success("Active alerts count retrieved successfully", count);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve active alerts count: " + e.getMessage());
        }
    }
    @PostMapping("/alerts/create")
    public ResponseEntity<ApiResponse<StockAlertResponse>> createStockAlert(
            @RequestBody StockAlertRequest request,
            Principal principal) {
        try {
            StockAlertResponse response = inventoryService.createStockAlert(principal.getName(), request);
            return ResponseUtil.success("Stock alert created successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to create stock alert: " + e.getMessage());
        }
    }
    @GetMapping("/alerts/product/{productId}")
    public ResponseEntity<ApiResponse<List<StockAlertResponse>>> getProductAlerts(
            @PathVariable Long productId) {
        try {
            List<StockAlertResponse> response = inventoryService.getProductAlerts(productId);
            return ResponseUtil.success("Product alerts retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve product alerts: " + e.getMessage());
        }
    }
    @PutMapping("/alerts/{alertId}/resolve")
    public ResponseEntity<ApiResponse<StockAlertResponse>> resolveAlert(
            @PathVariable Long alertId,
            @RequestParam(required = false) String notes,
            Principal principal) {
        try {
            StockAlertResponse response = inventoryService.resolveAlert(principal.getName(), alertId, notes);
            return ResponseUtil.success("Alert resolved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to resolve alert: " + e.getMessage());
        }
    }
    @PutMapping("/alerts/{alertId}/ignore")
    public ResponseEntity<ApiResponse<StockAlertResponse>> ignoreAlert(
            @PathVariable Long alertId,
            @RequestParam(required = false) String notes,
            Principal principal) {
        try {
            StockAlertResponse response = inventoryService.ignoreAlert(principal.getName(), alertId, notes);
            return ResponseUtil.success("Alert ignored successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to ignore alert: " + e.getMessage());
        }
    }
    @PostMapping("/alerts/check")
    public ResponseEntity<ApiResponse<Void>> checkLowStockAlerts() {
        try {
            inventoryService.checkAndCreateLowStockAlerts();
            return ResponseUtil.success("Low stock alerts check completed successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to check low stock alerts: " + e.getMessage());
        }
    }
    @GetMapping("/reports/low-stock")
    public ResponseEntity<ApiResponse<List<InventoryDashboardResponse.LowStockProductResponse>>> getLowStockProducts() {
        try {
            List<InventoryDashboardResponse.LowStockProductResponse> response = inventoryService.getLowStockProducts();
            return ResponseUtil.success("Low stock products retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve low stock products: " + e.getMessage());
        }
    }
    @GetMapping("/reports/out-of-stock")
    public ResponseEntity<ApiResponse<List<InventoryDashboardResponse.LowStockProductResponse>>> getOutOfStockProducts() {
        try {
            List<InventoryDashboardResponse.LowStockProductResponse> response = inventoryService.getOutOfStockProducts();
            return ResponseUtil.success("Out of stock products retrieved successfully", response);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to retrieve out of stock products: " + e.getMessage());
        }
    }
    @PostMapping("/maintenance/cleanup")
    public ResponseEntity<ApiResponse<Void>> cleanupOldMovements(
            @RequestParam(defaultValue = "365") int daysToKeep) {
        try {
            inventoryService.cleanupOldMovements(daysToKeep);
            return ResponseUtil.success("Old movements cleanup completed successfully", null);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to cleanup old movements: " + e.getMessage());
        }
    }
    @PostMapping("/test/initialize-movements")
    public ResponseEntity<ApiResponse<String>> initializeTestMovements(Principal principal) {
        try {
            String userEmail = principal.getName();
            for (Long productId = 1L; productId <= 5L; productId++) {
                try {
                    inventoryService.initializeProductStock(userEmail, productId, 100);
                    InventoryMovementRequest stockInRequest = new InventoryMovementRequest(
                        productId,
                        InventoryMovement.MovementType.STOCK_IN,
                        50,
                        "Stock replenishment",
                        "RESTOCK-" + productId
                    );
                    inventoryService.updateStock(userEmail, stockInRequest);
                    InventoryMovementRequest saleRequest = new InventoryMovementRequest(
                        productId,
                        InventoryMovement.MovementType.SALE,
                        10,
                        "Customer purchase",
                        "SALE-" + productId
                    );
                    inventoryService.updateStock(userEmail, saleRequest);
                } catch (Exception e) {
                    System.out.println("Failed to initialize movements for product " + productId + ": " + e.getMessage());
                }
            }
            return ResponseUtil.success("Test inventory movements initialized successfully", 
                "Sample movements created for products 1-5");
        } catch (Exception e) {
            return ResponseUtil.error("Failed to initialize test movements: " + e.getMessage());
        }
    }
}
