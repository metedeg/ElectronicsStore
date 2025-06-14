package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.NotificationResponse;
import java.util.List;
public interface INotificationService {
    void sendNotification(Long userId, String title, String message);
    void createNotification(String userEmail, String title, String message, Long referenceId);
    List<NotificationResponse> getNotifications(String userEmail);
    void markAsRead(Long notificationId, String userEmail);
    void markAllAsRead(String userEmail);
    List<NotificationResponse> getUnreadNotifications(String userEmail);
}
