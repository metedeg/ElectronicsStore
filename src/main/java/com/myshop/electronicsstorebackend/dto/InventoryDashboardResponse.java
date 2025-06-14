package com.myshop.electronicsstorebackend.dto;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;
public record InventoryDashboardResponse(
        Long totalProducts,
        Long lowStockProducts,
        Long outOfStockProducts,
        Long activeAlerts,
        Integer totalStockValue,
        List<LowStockProductResponse> lowStockProductsList,
        List<StockAlertResponse> recentAlerts,
        List<InventoryMovementResponse> recentMovements,
        InventoryStatistics statistics,
        LocalDateTime lastUpdated
) {
    public InventoryDashboardResponse {
        Objects.requireNonNull(totalProducts, "Total products cannot be null");
        Objects.requireNonNull(lowStockProducts, "Low stock products cannot be null");
        Objects.requireNonNull(outOfStockProducts, "Out of stock products cannot be null");
        Objects.requireNonNull(activeAlerts, "Active alerts cannot be null");
        Objects.requireNonNull(totalStockValue, "Total stock value cannot be null");
        Objects.requireNonNull(lowStockProductsList, "Low stock products list cannot be null");
        Objects.requireNonNull(recentAlerts, "Recent alerts cannot be null");
        Objects.requireNonNull(recentMovements, "Recent movements cannot be null");
        Objects.requireNonNull(statistics, "Statistics cannot be null");
        Objects.requireNonNull(lastUpdated, "Last updated cannot be null");
    }
    public record LowStockProductResponse(
            Long productId,
            String productName,
            String productSku,
            Integer currentStock,
            Integer threshold,
            String categoryName,
            String brandName,
            Boolean isOutOfStock
    ) {
        public LowStockProductResponse {
            Objects.requireNonNull(productId, "Product ID cannot be null");
            Objects.requireNonNull(productName, "Product name cannot be null");
            Objects.requireNonNull(currentStock, "Current stock cannot be null");
            Objects.requireNonNull(threshold, "Threshold cannot be null");
            Objects.requireNonNull(isOutOfStock, "Is out of stock cannot be null");
        }
    }
    public record InventoryStatistics(
            Integer totalStockIn,
            Integer totalStockOut,
            Integer totalSales,
            Integer totalReturns,
            Integer totalAdjustments,
            LocalDateTime periodStart,
            LocalDateTime periodEnd
    ) {
        public InventoryStatistics {
            Objects.requireNonNull(totalStockIn, "Total stock in cannot be null");
            Objects.requireNonNull(totalStockOut, "Total stock out cannot be null");
            Objects.requireNonNull(totalSales, "Total sales cannot be null");
            Objects.requireNonNull(totalReturns, "Total returns cannot be null");
            Objects.requireNonNull(totalAdjustments, "Total adjustments cannot be null");
            Objects.requireNonNull(periodStart, "Period start cannot be null");
            Objects.requireNonNull(periodEnd, "Period end cannot be null");
        }
    }
}
