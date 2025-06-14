package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.*;
import com.myshop.electronicsstorebackend.entity.*;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import com.myshop.electronicsstorebackend.enums.PaymentMethod;
import com.myshop.electronicsstorebackend.factory.DiscountStrategyFactory;
import com.myshop.electronicsstorebackend.factory.PaymentFactory;
import com.myshop.electronicsstorebackend.mapper.OrderMapper;
import com.myshop.electronicsstorebackend.observer.OrderEventPublisher;
import com.myshop.electronicsstorebackend.strategy.DiscountStrategy;
import com.myshop.electronicsstorebackend.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.annotation.Propagation;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
@Service
@RequiredArgsConstructor
@Slf4j
public class OrderServiceImpl implements IOrderService {
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final ShippingAddressRepository shippingAddressRepository;
    private final PaymentRepository paymentRepository;
    private final ProductRepository productRepository;
    private final CouponRepository couponRepository;
    private final UserAddressRepository userAddressRepository;
    private final UserRepository userRepository;
    private final OrderStatusHistoryRepository orderStatusHistoryRepository;
    private final DiscountStrategyFactory discountStrategyFactory;
    private final PaymentFactory paymentFactory;
    private final OrderMapper orderMapper;
    private final OrderEventPublisher eventPublisher;
    private final ICartService cartService;
    private final INotificationService notificationService;
    private final IProductDiscountService productDiscountService;
    private final InventoryMovementRepository inventoryMovementRepository;
    private final ISurveyService surveyService;
    @Override
    @Transactional
    public OrderResponse placeOrder(OrderRequest request, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<OrderItem> orderItems = createOrderItems(request.items());
        BigDecimal totalAmount = calculateTotalAmount(orderItems);
        DiscountStrategy discountStrategy = discountStrategyFactory.createDiscountStrategy(request.couponCode());
        BigDecimal discountedAmount = discountStrategy.applyDiscount(totalAmount);
        ShippingAddress shippingAddress = createShippingAddress(user, request);
        ShippingAddress savedAddress = shippingAddressRepository.save(shippingAddress);
        String paymentMethodStr = request.paymentMethod() != null ? request.paymentMethod() : "CREDIT_CARD";
        Payment payment = paymentFactory.createPayment(paymentMethodStr, discountedAmount);
        Order order = Order.builder()
                .user(user)
                .orderDate(LocalDateTime.now())
                .status(OrderStatus.PENDING)
                .totalAmount(discountedAmount)
                .shippingAddress(savedAddress)
                .build();
        if (request.couponCode() != null && !request.couponCode().isBlank()) {
            Coupon coupon = couponRepository.findByCodeAndActiveTrue(request.couponCode())
                    .orElseThrow(() -> new RuntimeException("Invalid coupon"));
            order.setCoupon(coupon);
            updateCouponUsage(coupon);
        }
        Order savedOrder = orderRepository.save(order);
        payment.setOrder(savedOrder);
        paymentRepository.save(payment);
        savedOrder.setPayment(payment);
        orderItems.forEach(item -> {
            item.setOrder(savedOrder);
        });
        orderItemRepository.saveAll(orderItems);
        savedOrder.setItems(orderItems);
        orderItems.forEach(this::updateProductStock);
        createOrderStatusHistory(savedOrder, OrderStatus.PENDING, "Order placed by user.");
        notificationService.createNotification(
            userEmail,
            "Order Confirmation",
            "Your order number #" + savedOrder.getId() + " has been received by us. Thank you for choosing us.",
            savedOrder.getId()
        );
        eventPublisher.publishOrderPlaced(savedOrder);
        cartService.clearCart(userEmail);
        return orderMapper.toOrderResponse(savedOrder);
    }
    @Override
    public List<OrderResponse> getOrdersByUser(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        List<Order> orders = orderRepository.findByUserOrderByOrderDateDesc(user);
        return orderMapper.toOrderResponseList(orders);
    }
    @Override
    public OrderResponse getOrderById(Long orderId, String userEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        validateOrderAccess(order, user);
        return orderMapper.toOrderResponse(order);
    }
    @Override
    public List<OrderResponse> getAllOrders() {
        List<Order> orders = orderRepository.findAllByOrderByOrderDateDesc();
        return orderMapper.toOrderResponseList(orders);
    }
    @Override
    public List<OrderResponse> getAllOrdersSortedByDate() {
        List<Order> orders = orderRepository.findAllByOrderByOrderDateDesc();
        return orderMapper.toOrderResponseList(orders);
    }
    @Override
    public List<OrderResponse> getOrdersByStatus(String status) {
        try {
            OrderStatus enumStatus = OrderStatus.valueOf(status.toUpperCase());
            List<Order> orders = orderRepository.findByStatusOrderByOrderDateDesc(enumStatus);
            return orderMapper.toOrderResponseList(orders);
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid order status: " + status);
        }
    }
    @Override
    public List<OrderResponse> searchOrders(String searchTerm) {
        if (searchTerm == null || searchTerm.trim().isEmpty()) {
            return getAllOrdersSortedByDate();
        }
        List<Order> orders = orderRepository.searchOrdersOrderByOrderDateDesc(searchTerm.trim());
        return orderMapper.toOrderResponseList(orders);
    }
    @Override
    public BigDecimal getTotalSpendingByUser(Long userId) {
        return orderRepository.findByUserId(userId).stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    @Override
    public BigDecimal getTotalSpendingByUserBetweenDates(Long userId, LocalDateTime start, LocalDateTime end) {
        return orderRepository.findByUserIdAndOrderDateBetween(userId, start, end).stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    @Override
    @Transactional
    public void cancelOrder(Long orderId, String userEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        validateOrderAccess(order, user);
        if (order.getStatus() == OrderStatus.CANCELLED) {
            throw new IllegalStateException("Order is already cancelled.");
        }
        OrderStatus oldStatus = order.getStatus();
        order.setStatus(OrderStatus.CANCELLED);
        Payment payment = order.getPayment();
        if (payment != null && payment.getPaid()) {
            payment.setStatus("REFUNDED");
            payment.setPaymentDate(LocalDateTime.now()); // Set refund date
            paymentRepository.save(payment);
        }
        order.getItems().forEach(this::restoreProductStock);
        orderRepository.save(order);
        createOrderStatusHistory(order, OrderStatus.CANCELLED, "Order cancelled by user.");
        eventPublisher.publishOrderCancelled(order);
        eventPublisher.publishOrderStatusChanged(order, oldStatus.name(), OrderStatus.CANCELLED.name());
    }
    @Override
    @Transactional
    public void confirmDelivery(Long orderId, String userEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        validateOrderAccess(order, user);
        if (order.getStatus() != OrderStatus.SHIPPED) {
            throw new IllegalStateException("Order must be shipped to confirm delivery.");
        }
        OrderStatus oldStatus = order.getStatus();
        order.setStatus(OrderStatus.DELIVERED);
        Payment payment = order.getPayment();
        if (payment != null && payment.getMethod() == PaymentMethod.CASH_ON_DELIVERY && !payment.getPaid()) {
            payment.setPaid(true);
            payment.setStatus("COMPLETED");
            payment.setPaymentDate(LocalDateTime.now());
            paymentRepository.save(payment);
        }
        orderRepository.save(order);
        createOrderStatusHistory(order, OrderStatus.DELIVERED, "Delivery confirmed by user.");
        eventPublisher.publishOrderStatusChanged(order, oldStatus.name(), OrderStatus.DELIVERED.name());
        eventPublisher.publishOrderDelivered(order);
        
        // Send survey invitation when order is confirmed as delivered
        try {
            surveyService.sendSurveyInvitation(orderId);
            log.info("Survey invitation triggered for delivered Order ID: {}", orderId);
        } catch (Exception e) {
            log.error("Failed to send survey invitation for Order ID: {} - Error: {}", orderId, e.getMessage());
            // Don't throw exception as survey invitation failure shouldn't break order delivery confirmation
        }
    }
    @Override
    @Transactional
    public void updateOrderStatus(Long orderId, String status) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        OrderStatus newStatus;
        try {
            newStatus = OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new RuntimeException("Invalid order status: " + status);
        }
        OrderStatus oldStatus = order.getStatus();
        order.setStatus(newStatus);
        orderRepository.save(order);
        createOrderStatusHistory(order, newStatus, "Status updated by admin.");
        eventPublisher.publishOrderStatusChanged(order, oldStatus.name(), newStatus.name());
        
        // Send survey invitation when order status is updated to DELIVERED
        if (newStatus == OrderStatus.DELIVERED && oldStatus != OrderStatus.DELIVERED) {
            try {
                surveyService.sendSurveyInvitation(orderId);
                log.info("Survey invitation triggered for delivered Order ID: {} (status updated by admin)", orderId);
            } catch (Exception e) {
                log.error("Failed to send survey invitation for Order ID: {} - Error: {}", orderId, e.getMessage());
                // Don't throw exception as survey invitation failure shouldn't break order status update
            }
        }
    }
    @Override
    public OrderStatisticsResponse getOrderStatistics() {
        List<Order> allOrders = orderRepository.findAll();
        Long totalOrders = (long) allOrders.size();
        Double totalRevenue = allOrders.stream()
                .map(Order::getTotalAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add)
                .doubleValue();
        return new OrderStatisticsResponse(totalOrders, totalRevenue, "N/A", 0L);
    }
    @Override
    public List<OrderStatusHistoryResponse> getOrderStatusHistory(Long orderId, String userEmail) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        validateOrderAccess(order, user);
        List<OrderStatusHistory> histories = orderStatusHistoryRepository.findByOrderOrderByUpdatedAtDesc(order);
        return orderMapper.toOrderStatusHistoryResponseList(histories);
    }
    private List<OrderItem> createOrderItems(List<OrderItemRequest> itemRequests) {
        return itemRequests.stream().map(itemReq -> {
            Product product = productRepository.findById(itemReq.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found"));
            if (product.getStock() < itemReq.quantity()) {
                throw new RuntimeException("Insufficient stock for product: " + product.getName());
            }
            BigDecimal effectivePrice = productDiscountService.calculateDiscountedPrice(product);
            OrderItem item = new OrderItem();
            item.setProduct(product);
            item.setQuantity(itemReq.quantity());
            item.setUnitPrice(effectivePrice); // Use discounted price as unit price
            item.setPrice(effectivePrice.multiply(BigDecimal.valueOf(itemReq.quantity())));
            return item;
        }).collect(Collectors.toList());
    }
    private BigDecimal calculateTotalAmount(List<OrderItem> orderItems) {
        return orderItems.stream()
                .map(OrderItem::getPrice)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }
    private ShippingAddress createShippingAddress(User user, OrderRequest request) {
        if (request.shippingAddressId() != null && request.shippingAddressId() > 0) {
            UserAddress userAddress = userAddressRepository.findById(request.shippingAddressId())
                    .orElseThrow(() -> new RuntimeException("Address not found"));
            return ShippingAddress.builder()
                    .fullName(userAddress.getFullName())
                    .phone(userAddress.getPhone())
                    .addressLine(userAddress.getAddressLine())
                    .city(userAddress.getCity())
                    .district(userAddress.getDistrict())
                    .postalCode(userAddress.getPostalCode())
                    .detailedAddress(userAddress.getDetailedAddress())
                    .neighborhood(userAddress.getNeighborhood())
                    .street(userAddress.getStreet())
                    .user(user)
                    .build();
        } else if (request.directShippingAddress() != null) {
            DirectShippingAddressRequest sa = request.directShippingAddress();
            return ShippingAddress.builder()
                    .fullName(sa.fullName())
                    .phone(sa.phone())
                    .addressLine(sa.addressLine())
                    .city(sa.city())
                    .district(sa.district())
                    .postalCode(sa.postalCode())
                    .detailedAddress(sa.detailedAddress())
                    .neighborhood(sa.neighborhood())
                    .street(sa.street())
                    .user(user)
                    .build();
        } else {
            throw new RuntimeException("Either shipping address ID or direct shipping address must be provided");
        }
    }
    private void updateCouponUsage(Coupon coupon) {
        coupon.setUsedCount(coupon.getUsedCount() + 1);
        couponRepository.save(coupon);
    }
    private void updateProductStock(OrderItem item) {
        Product product = item.getProduct();
        int oldStock = product.getStock();
        int newStock = oldStock - item.getQuantity();
        if (newStock < 0) {
            throw new RuntimeException("Insufficient stock for product: " + product.getName());
        }
        product.setStock(newStock);
        productRepository.save(product);
        log.info("Stock updated for product {} due to order {}: {} -> {}", 
                item.getProduct().getId(), item.getOrder().getId(), 
                oldStock, newStock);
        createManualInventoryMovement(item.getProduct(), item.getQuantity(), oldStock, newStock, 
                "SALE", "ORDER-" + item.getOrder().getId(), "Stock reduced due to order sale");
    }
    private void restoreProductStock(OrderItem item) {
        Product product = item.getProduct();
        int oldStock = product.getStock();
        int newStock = oldStock + item.getQuantity();
        product.setStock(newStock);
        productRepository.save(product);
        log.info("Stock restored for product {} due to order cancellation {}: {} -> {}", 
                item.getProduct().getId(), item.getOrder().getId(), 
                oldStock, newStock);
        createManualInventoryMovement(item.getProduct(), item.getQuantity(), oldStock, newStock, 
                "RETURN", "CANCEL-ORDER-" + item.getOrder().getId(), "Stock restored due to order cancellation");
    }
    private void createOrderStatusHistory(Order order, OrderStatus status, String description) {
        OrderStatusHistory history = new OrderStatusHistory();
        history.setOrder(order);
        history.setStatus(status);
        history.setDescription(description);
        history.setUpdatedAt(LocalDateTime.now());
        orderStatusHistoryRepository.save(history);
    }
    private void validateOrderAccess(Order order, User user) {
        boolean isAdmin = user.getRoles().stream()
                .anyMatch(role -> role.getName().equalsIgnoreCase("ROLE_ADMIN"));
        if (!isAdmin && !order.getUser().getId().equals(user.getId())) {
            throw new AccessDeniedException("Access denied");
        }
    }
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    private void createManualInventoryMovement(Product product, int quantity, int oldStock, int newStock, 
                                             String movementType, String reference, String reason) {
        try {
            User systemUser = userRepository.findByEmail("system@millerstore.com")
                    .orElse(null); // If no system user, proceed without user reference
            InventoryMovement movement = InventoryMovement.builder()
                    .product(product)
                    .movementType(InventoryMovement.MovementType.valueOf(movementType))
                    .quantity(quantity)
                    .previousStock(oldStock)
                    .newStock(newStock)
                    .reason(reason)
                    .reference(reference)
                    .createdBy(systemUser)
                    .createdAt(LocalDateTime.now())
                    .build();
            inventoryMovementRepository.save(movement);
            log.info("Manual inventory movement created: Product={}, Type={}, Quantity={}, {}->{}",
                    product.getId(), movementType, quantity, oldStock, newStock);
        } catch (Exception e) {
            log.warn("Failed to create manual inventory movement for product {}: {}", 
                    product.getId(), e.getMessage());
        }
    }
}
