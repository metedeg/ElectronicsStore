package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.CartItem;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CartItemRepository extends JpaRepository<CartItem, Long> {
}
