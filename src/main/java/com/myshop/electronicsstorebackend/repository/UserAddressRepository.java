package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.entity.UserAddress;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
public interface UserAddressRepository extends JpaRepository<UserAddress, Long> {
    List<UserAddress> findByUser(User user);
}
