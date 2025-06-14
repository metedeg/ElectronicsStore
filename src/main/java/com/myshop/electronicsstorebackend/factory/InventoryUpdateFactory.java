package com.myshop.electronicsstorebackend.factory;

// GoF Factory Pattern: Creates appropriate inventory update strategy based on operation type
import com.myshop.electronicsstorebackend.strategy.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
@Component
@RequiredArgsConstructor
public class InventoryUpdateFactory {
    private final StockInStrategy stockInStrategy;
    private final StockOutStrategy stockOutStrategy;
    private final StockAdjustmentStrategy stockAdjustmentStrategy;
    public InventoryUpdateStrategy createStrategy(String updateType) {
        switch (updateType.toUpperCase()) {
            case "STOCK_IN":
            case "IN":
                return stockInStrategy;
            case "STOCK_OUT":
            case "OUT":
                return stockOutStrategy;
            case "ADJUSTMENT":
            case "ADJUST":
                return stockAdjustmentStrategy;
            default:
                throw new IllegalArgumentException("Unsupported inventory update type: " + updateType);
        }
    }
    public InventoryUpdateStrategy createStrategyByMovementType(String movementType) {
        switch (movementType.toUpperCase()) {
            case "STOCK_IN":
            case "SALE":
            case "RETURN":
                return stockInStrategy;
            case "STOCK_OUT":
            case "DAMAGED":
            case "EXPIRED":
                return stockOutStrategy;
            case "ADJUSTMENT":
            case "INITIAL_STOCK":
                return stockAdjustmentStrategy;
            default:
                throw new IllegalArgumentException("Unsupported movement type: " + movementType);
        }
    }
}
