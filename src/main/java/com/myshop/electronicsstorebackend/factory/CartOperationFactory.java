package com.myshop.electronicsstorebackend.factory;

// GoF Factory Pattern: Creates appropriate cart operation strategy based on operation type
import com.myshop.electronicsstorebackend.strategy.AddToCartStrategy;
import com.myshop.electronicsstorebackend.strategy.CartOperationStrategy;
import com.myshop.electronicsstorebackend.strategy.UpdateCartStrategy;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
@Component
@RequiredArgsConstructor
public class CartOperationFactory {
    private final AddToCartStrategy addToCartStrategy;
    private final UpdateCartStrategy updateCartStrategy;
    public CartOperationStrategy createStrategy(String operationType) {
        switch (operationType.toUpperCase()) {
            case "ADD":
                return addToCartStrategy;
            case "UPDATE":
                return updateCartStrategy;
            default:
                throw new IllegalArgumentException("Unsupported cart operation type: " + operationType);
        }
    }
}
