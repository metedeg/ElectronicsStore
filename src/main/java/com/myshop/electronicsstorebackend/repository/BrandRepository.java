package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Brand;
import org.springframework.data.jpa.repository.JpaRepository;
public interface BrandRepository extends JpaRepository<Brand, Long> {
}
