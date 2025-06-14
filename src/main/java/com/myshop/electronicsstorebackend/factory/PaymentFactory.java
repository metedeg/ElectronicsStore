package com.myshop.electronicsstorebackend.factory;
import com.myshop.electronicsstorebackend.entity.Payment;
import com.myshop.electronicsstorebackend.enums.PaymentMethod;
import org.springframework.stereotype.Component;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;
// GoF Factory Pattern: Creates payment objects based on method type
@Component
public class PaymentFactory {
    public Payment createPayment(String method, BigDecimal amount) {
        PaymentMethod paymentMethod = PaymentMethod.valueOf(method.toUpperCase());
        String status;
        boolean paid;
        LocalDateTime paymentDate = null;
        switch (paymentMethod) {
            case CREDIT_CARD:
            case PAYPAL:
                status = "COMPLETED";
                paid = true;
                paymentDate = LocalDateTime.now();
                break;
            case CASH_ON_DELIVERY:
                status = "PENDING";
                paid = false;
                paymentDate = null;
                break;
            default:
                status = "PENDING";
                paid = false;
                paymentDate = null;
                break;
        }
        return Payment.builder()
                .method(paymentMethod)
                .amount(amount)
                .paymentDate(paymentDate)
                .status(status)
                .paid(paid)
                .transactionId(generateTransactionId())
                .build();
    }
    private String generateTransactionId() {
        return "TXN-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }
}
