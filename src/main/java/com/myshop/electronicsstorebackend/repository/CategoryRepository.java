package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Category;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CategoryRepository extends JpaRepository<Category, Long> {
}
