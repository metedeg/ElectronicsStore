package com.myshop.electronicsstorebackend.repository;
import com.myshop.electronicsstorebackend.entity.Order;
import com.myshop.electronicsstorebackend.entity.Survey;
import com.myshop.electronicsstorebackend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;
public interface SurveyRepository extends JpaRepository<Survey, Long> {
    Optional<Survey> findByUser(User user);
    List<Survey> findAllByOrderByCreatedAtDesc();
    boolean existsByUser(User user);
    boolean existsByUserAndOrder(User user, Order order);
    Optional<Survey> findByUserAndOrder(User user, Order order);
    
    // New methods for survey invitation system
    Optional<Survey> findByOrder(Order order);
    Optional<Survey> findByInvitationToken(String invitationToken);
}
