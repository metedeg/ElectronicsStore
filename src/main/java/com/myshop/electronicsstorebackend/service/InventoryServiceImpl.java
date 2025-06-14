package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.*;
import com.myshop.electronicsstorebackend.entity.*;
import com.myshop.electronicsstorebackend.factory.InventoryUpdateFactory;
import com.myshop.electronicsstorebackend.mapper.InventoryMapper;
import com.myshop.electronicsstorebackend.repository.*;
import com.myshop.electronicsstorebackend.strategy.InventoryUpdateStrategy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
@Service
@RequiredArgsConstructor
@Slf4j
public class InventoryServiceImpl implements IInventoryService {
    private final InventoryMovementRepository inventoryMovementRepository;
    private final StockAlertRepository stockAlertRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;
    private final InventoryMapper inventoryMapper;
    private final InventoryUpdateFactory inventoryUpdateFactory;
    @Override
    @Transactional
    public InventoryMovementResponse updateStock(String userEmail, InventoryMovementRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        InventoryUpdateStrategy strategy = inventoryUpdateFactory
                .createStrategyByMovementType(request.movementType().name());
        InventoryMovement movement = strategy.execute(product, request.quantity(), 
                request.reason(), request.reference(), user);
        productRepository.save(product);
        InventoryMovement savedMovement = inventoryMovementRepository.save(movement);
        checkAndCreateLowStockAlert(product);
        log.info("Stock updated for product {} by user {}", request.productId(), userEmail);
        return inventoryMapper.toInventoryMovementResponse(savedMovement);
    }
    @Override
    public List<InventoryMovementResponse> getProductStockHistory(Long productId) {
        List<InventoryMovement> movements = inventoryMovementRepository
                .findByProductIdOrderByCreatedAtDesc(productId);
        return inventoryMapper.toInventoryMovementResponseList(movements);
    }
    @Override
    public Page<InventoryMovementResponse> getProductStockHistory(Long productId, Pageable pageable) {
        Page<InventoryMovement> movements = inventoryMovementRepository
                .findByProductIdOrderByCreatedAtDesc(productId, pageable);
        return movements.map(inventoryMapper::toInventoryMovementResponse);
    }
    @Override
    public List<InventoryMovementResponse> getAllMovements() {
        List<InventoryMovement> movements = inventoryMovementRepository
                .findAll().stream()
                .sorted((a, b) -> b.getCreatedAt().compareTo(a.getCreatedAt()))
                .collect(Collectors.toList());
        return inventoryMapper.toInventoryMovementResponseList(movements);
    }
    @Override
    public Page<InventoryMovementResponse> getAllMovements(Pageable pageable) {
        Page<InventoryMovement> movements = inventoryMovementRepository.findAll(pageable);
        return movements.map(inventoryMapper::toInventoryMovementResponse);
    }
    @Override
    public List<InventoryMovementResponse> getMovementsByDateRange(LocalDateTime startDate, LocalDateTime endDate) {
        List<InventoryMovement> movements = inventoryMovementRepository
                .findByDateRange(startDate, endDate);
        return inventoryMapper.toInventoryMovementResponseList(movements);
    }
    @Override
    public List<InventoryMovementResponse> getMovementsByType(String movementType) {
        InventoryMovement.MovementType type = InventoryMovement.MovementType.valueOf(movementType.toUpperCase());
        List<InventoryMovement> movements = inventoryMovementRepository
                .findByMovementTypeOrderByCreatedAtDesc(type);
        return inventoryMapper.toInventoryMovementResponseList(movements);
    }
    @Override
    @Transactional
    public StockAlertResponse createStockAlert(String userEmail, StockAlertRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Product product = productRepository.findById(request.productId())
                .orElseThrow(() -> new RuntimeException("Product not found"));
        if (stockAlertRepository.existsByProductIdAndStatus(request.productId(), StockAlert.AlertStatus.ACTIVE)) {
            throw new RuntimeException("Active alert already exists for this product");
        }
        StockAlert alert = inventoryMapper.toStockAlert(product, request.threshold(), product.getStock());
        StockAlert savedAlert = stockAlertRepository.save(alert);
        log.info("Stock alert created for product {} by user {}", request.productId(), userEmail);
        return inventoryMapper.toStockAlertResponse(savedAlert);
    }
    @Override
    public List<StockAlertResponse> getActiveAlerts() {
        List<StockAlert> alerts = stockAlertRepository.findActiveAlerts();
        return inventoryMapper.toStockAlertResponseList(alerts);
    }
    @Override
    public Page<StockAlertResponse> getActiveAlerts(Pageable pageable) {
        Page<StockAlert> alerts = stockAlertRepository.findActiveAlerts(pageable);
        return alerts.map(inventoryMapper::toStockAlertResponse);
    }
    @Override
    public List<StockAlertResponse> getProductAlerts(Long productId) {
        List<StockAlert> alerts = stockAlertRepository.findByProductIdOrderByCreatedAtDesc(productId);
        return inventoryMapper.toStockAlertResponseList(alerts);
    }
    @Override
    @Transactional
    public StockAlertResponse resolveAlert(String userEmail, Long alertId, String notes) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        StockAlert alert = stockAlertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found"));
        alert.resolve(user, notes);
        StockAlert savedAlert = stockAlertRepository.save(alert);
        log.info("Stock alert {} resolved by user {}", alertId, userEmail);
        return inventoryMapper.toStockAlertResponse(savedAlert);
    }
    @Override
    @Transactional
    public StockAlertResponse ignoreAlert(String userEmail, Long alertId, String notes) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        StockAlert alert = stockAlertRepository.findById(alertId)
                .orElseThrow(() -> new RuntimeException("Alert not found"));
        alert.ignore(user, notes);
        StockAlert savedAlert = stockAlertRepository.save(alert);
        log.info("Stock alert {} ignored by user {}", alertId, userEmail);
        return inventoryMapper.toStockAlertResponse(savedAlert);
    }
    @Override
    @Transactional
    public void checkAndCreateLowStockAlerts() {
        List<Product> products = productRepository.findAll();
        for (Product product : products) {
            checkAndCreateLowStockAlert(product);
        }
        log.info("Low stock alerts check completed");
    }
    @Override
    public Long getActiveAlertsCount() {
        return stockAlertRepository.countActiveAlerts();
    }
    @Override
    public InventoryDashboardResponse getDashboard() {
        Long totalProducts = productRepository.count();
        List<InventoryDashboardResponse.LowStockProductResponse> lowStockProducts = getLowStockProducts();
        List<InventoryDashboardResponse.LowStockProductResponse> outOfStockProducts = getOutOfStockProducts();
        Long activeAlerts = getActiveAlertsCount();
        List<StockAlertResponse> recentAlerts = getActiveAlerts().stream()
                .limit(10)
                .collect(Collectors.toList());
        List<InventoryMovementResponse> recentMovements = getAllMovements().stream()
                .limit(20)
                .collect(Collectors.toList());
        LocalDateTime thirtyDaysAgo = LocalDateTime.now().minusDays(30);
        LocalDateTime now = LocalDateTime.now();
        InventoryDashboardResponse.InventoryStatistics statistics = calculateStatistics(thirtyDaysAgo, now);
        return new InventoryDashboardResponse(
                totalProducts,
                (long) lowStockProducts.size(),
                (long) outOfStockProducts.size(),
                activeAlerts,
                calculateTotalStockValue(),
                lowStockProducts,
                recentAlerts,
                recentMovements,
                statistics,
                LocalDateTime.now()
        );
    }
    @Override
    public List<InventoryDashboardResponse.LowStockProductResponse> getLowStockProducts() {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .filter(product -> product.getStock() <= 10 && product.getStock() > 0) // Low stock threshold
                .map(this::mapToLowStockProductResponse)
                .collect(Collectors.toList());
    }
    @Override
    public List<InventoryDashboardResponse.LowStockProductResponse> getOutOfStockProducts() {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .filter(product -> product.getStock() == 0)
                .map(this::mapToLowStockProductResponse)
                .collect(Collectors.toList());
    }
    @Override
    @Transactional
    public void bulkUpdateStock(String userEmail, List<InventoryMovementRequest> requests) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        for (InventoryMovementRequest request : requests) {
            try {
                updateStock(userEmail, request);
            } catch (Exception e) {
                log.error("Failed to update stock for product {}: {}", request.productId(), e.getMessage());
            }
        }
        log.info("Bulk stock update completed for {} products by user {}", requests.size(), userEmail);
    }
    @Override
    @Transactional
    public void initializeProductStock(String userEmail, Long productId, Integer initialStock) {
        InventoryMovementRequest request = new InventoryMovementRequest(
                productId,
                InventoryMovement.MovementType.INITIAL_STOCK,
                initialStock,
                "Initial stock setup",
                "INIT-" + productId
        );
        updateStock(userEmail, request);
        log.info("Initial stock set for product {} by user {}", productId, userEmail);
    }
    @Override
    @Transactional
    public void cleanupOldMovements(int daysToKeep) {
        LocalDateTime cutoffDate = LocalDateTime.now().minusDays(daysToKeep);
        List<InventoryMovement> oldMovements = inventoryMovementRepository
                .findByDateRange(LocalDateTime.now().minusYears(10), cutoffDate);
        inventoryMovementRepository.deleteAll(oldMovements);
        log.info("Cleaned up {} old inventory movements older than {} days", oldMovements.size(), daysToKeep);
    }
    private void checkAndCreateLowStockAlert(Product product) {
        int lowStockThreshold = 10; // Default threshold
        if (product.getStock() <= lowStockThreshold) {
            if (!stockAlertRepository.existsByProductIdAndStatus(product.getId(), StockAlert.AlertStatus.ACTIVE)) {
                StockAlert alert = inventoryMapper.toStockAlert(product, lowStockThreshold, product.getStock());
                stockAlertRepository.save(alert);
                log.info("Low stock alert created for product {}", product.getId());
            }
        }
    }
    private InventoryDashboardResponse.LowStockProductResponse mapToLowStockProductResponse(Product product) {
        return new InventoryDashboardResponse.LowStockProductResponse(
                product.getId(),
                product.getName(),
                "SKU-" + product.getId(),
                product.getStock(),
                10, // Default threshold
                product.getCategory() != null ? product.getCategory().getName() : "Unknown",
                product.getBrand() != null ? product.getBrand().getName() : "Unknown",
                product.getStock() == 0
        );
    }
    private InventoryDashboardResponse.InventoryStatistics calculateStatistics(LocalDateTime startDate, LocalDateTime endDate) {
        Integer totalStockIn = inventoryMovementRepository.getTotalQuantityByProductAndTypeAndDateRange(
                null, InventoryMovement.MovementType.STOCK_IN, startDate, endDate) != null ?
                inventoryMovementRepository.getTotalQuantityByProductAndTypeAndDateRange(
                        null, InventoryMovement.MovementType.STOCK_IN, startDate, endDate) : 0;
        Integer totalStockOut = inventoryMovementRepository.getTotalQuantityByProductAndTypeAndDateRange(
                null, InventoryMovement.MovementType.STOCK_OUT, startDate, endDate) != null ?
                inventoryMovementRepository.getTotalQuantityByProductAndTypeAndDateRange(
                        null, InventoryMovement.MovementType.STOCK_OUT, startDate, endDate) : 0;
        Integer totalSales = totalStockOut;
        Integer totalReturns = 0;
        Integer totalAdjustments = 0;
        return new InventoryDashboardResponse.InventoryStatistics(
                totalStockIn,
                totalStockOut,
                totalSales,
                totalReturns,
                totalAdjustments,
                startDate,
                endDate
        );
    }
    private Integer calculateTotalStockValue() {
        List<Product> products = productRepository.findAll();
        return products.stream()
                .mapToInt(product -> product.getPrice().intValue() * product.getStock())
                .sum();
    }
}
