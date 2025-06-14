package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Payment;
import org.springframework.data.jpa.repository.JpaRepository;
public interface PaymentRepository extends JpaRepository<Payment, Long> {
}
