package com.myshop.electronicsstorebackend.observer;
import com.myshop.electronicsstorebackend.entity.Order;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import com.myshop.electronicsstorebackend.service.ISurveyService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
// GoF Observer Pattern: Publishes order lifecycle events to interested observers
@Component
@RequiredArgsConstructor
@Slf4j
public class OrderEventPublisher {
    private final ISurveyService surveyService;

    public void publishOrderPlaced(Order order) {
        log.info("Order placed event: Order ID {} for user {}", 
                order.getId(), order.getUser().getEmail());
        // Additional observers can be notified here
    }
    public void publishOrderCancelled(Order order) {
        log.info("Order cancelled event: Order ID {} for user {}", 
                order.getId(), order.getUser().getEmail());
        // Additional observers can be notified here
    }
    public void publishOrderStatusChanged(Order order, String oldStatus, String newStatus) {
        log.info("Order status changed event: Order ID {} changed from {} to {}", 
                order.getId(), oldStatus, newStatus);
        
        // Observer Pattern: Automatically trigger survey invitation when status changes to DELIVERED
        if (OrderStatus.DELIVERED.name().equals(newStatus) && 
            !OrderStatus.DELIVERED.name().equals(oldStatus)) {
            triggerSurveyInvitation(order);
        }
    }
    public void publishOrderDelivered(Order order) {
        log.info("Order delivered event: Order ID {} for user {}", 
                order.getId(), order.getUser().getEmail());
        
        // Observer Pattern: Trigger survey invitation when order is delivered
        triggerSurveyInvitation(order);
    }

    @Async
    private void triggerSurveyInvitation(Order order) {
        try {
            log.info("Observer Pattern: Triggering survey invitation for delivered Order ID: {}", order.getId());
            surveyService.sendSurveyInvitation(order.getId());
        } catch (Exception e) {
            log.error("Observer Pattern: Failed to send survey invitation for Order ID: {} - Error: {}", 
                    order.getId(), e.getMessage());
        }
    }

    // Event Listener for order delivery events (Spring Event System integration)
    @EventListener
    @Async
    public void handleOrderDeliveryEvent(OrderDeliveryEvent event) {
        log.info("Event Listener: Handling order delivery event for Order ID: {}", event.getOrderId());
        try {
            surveyService.sendSurveyInvitation(event.getOrderId());
        } catch (Exception e) {
            log.error("Event Listener: Failed to process order delivery event for Order ID: {} - Error: {}", 
                    event.getOrderId(), e.getMessage());
        }
    }

    // Custom event class for order delivery
    public static class OrderDeliveryEvent {
        private final Long orderId;
        private final String userEmail;

        public OrderDeliveryEvent(Long orderId, String userEmail) {
            this.orderId = orderId;
            this.userEmail = userEmail;
        }

        public Long getOrderId() {
            return orderId;
        }

        public String getUserEmail() {
            return userEmail;
        }
    }
}
