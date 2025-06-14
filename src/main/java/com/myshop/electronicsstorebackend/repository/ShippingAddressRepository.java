package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.ShippingAddress;
import org.springframework.data.jpa.repository.JpaRepository;
public interface ShippingAddressRepository extends JpaRepository<ShippingAddress, Long> {
}
