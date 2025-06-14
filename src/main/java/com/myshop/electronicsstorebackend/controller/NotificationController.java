package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.NotificationResponse;
import com.myshop.electronicsstorebackend.service.INotificationService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {
    private final INotificationService notificationService;
    @GetMapping
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getUserNotifications(Principal principal) {
        List<NotificationResponse> notifications = notificationService.getNotifications(principal.getName());
        return ResponseUtil.success("Notifications retrieved successfully", notifications);
    }
    @PatchMapping("/{id}/mark-read")
    public ResponseEntity<ApiResponse<String>> markAsRead(@PathVariable Long id, Principal principal) {
        notificationService.markAsRead(id, principal.getName());
        return ResponseUtil.success("Notification marked as read");
    }
    @PatchMapping("/mark-all-read")
    public ResponseEntity<ApiResponse<String>> markAllAsRead(Principal principal) {
        notificationService.markAllAsRead(principal.getName());
        return ResponseUtil.success("All notifications marked as read");
    }
    @GetMapping("/unread")
    public ResponseEntity<ApiResponse<List<NotificationResponse>>> getUnreadNotifications(Principal principal) {
        List<NotificationResponse> notifications = notificationService.getUnreadNotifications(principal.getName());
        return ResponseUtil.success("Unread notifications retrieved successfully", notifications);
    }
}
