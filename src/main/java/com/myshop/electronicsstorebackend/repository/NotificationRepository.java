package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Notification;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;
@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {
    List<Notification> findByUser(User user);
    Optional<Notification> findByIdAndUserId(Long id, Long userId);
    List<Notification> findByUserIdAndIsReadFalse(Long userId);
}
