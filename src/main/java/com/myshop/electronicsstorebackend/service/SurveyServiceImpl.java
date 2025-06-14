package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.SurveyRequest;
import com.myshop.electronicsstorebackend.dto.SurveyResponse;
import com.myshop.electronicsstorebackend.entity.Order;
import com.myshop.electronicsstorebackend.entity.Survey;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.enums.OrderStatus;
import com.myshop.electronicsstorebackend.repository.OrderRepository;
import com.myshop.electronicsstorebackend.repository.SurveyRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
@Service
@RequiredArgsConstructor
@Slf4j
public class SurveyServiceImpl implements ISurveyService {
    private final SurveyRepository surveyRepository;
    private final UserRepository userRepository;
    private final OrderRepository orderRepository;
    private final MailService mailService;
    @Override
    @Transactional
    public SurveyResponse submitSurvey(String userEmail, Long orderId, SurveyRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        Survey existingSurvey = surveyRepository.findByUserAndOrder(user, order)
                .orElseThrow(() -> new RuntimeException("Survey invitation not found for this order"));
        if (existingSurvey.getIsSubmitted()) {
            throw new IllegalArgumentException("Survey already submitted for this order");
        }
        if (!order.getUser().getId().equals(user.getId())) {
            throw new IllegalArgumentException("Order does not belong to the user");
        }
        existingSurvey.setOverallRating(request.overallRating());
        existingSurvey.setProductQuality(request.productQuality());
        existingSurvey.setDeliverySpeed(request.deliverySpeed());
        existingSurvey.setCustomerService(request.customerService());
        existingSurvey.setComments(request.comments());
        existingSurvey.setSubmittedAt(LocalDateTime.now());
        existingSurvey.setIsSubmitted(true);
        Survey savedSurvey = surveyRepository.save(existingSurvey);
        log.info("Survey submitted for Order ID: {} by User: {}", orderId, userEmail);
        return new SurveyResponse(
                savedSurvey.getId(),
                savedSurvey.getUser().getId(),
                savedSurvey.getOrder().getId(),
                savedSurvey.getOverallRating(),
                savedSurvey.getProductQuality(),
                savedSurvey.getDeliverySpeed(),
                savedSurvey.getCustomerService(),
                savedSurvey.getComments(),
                savedSurvey.getCreatedAt(),
                savedSurvey.getInvitationSentAt(),
                savedSurvey.getIsInvitationSent(),
                savedSurvey.getSubmittedAt(),
                savedSurvey.getIsSubmitted(),
                null, // Don't expose token in response
                savedSurvey.getAverageRating()
        );
    }
    @Override
    public SurveyResponse getUserSurvey(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Survey survey = surveyRepository.findByUser(user)
                .orElseThrow(() -> new RuntimeException("No survey found for user"));
        return new SurveyResponse(
                survey.getId(),
                survey.getUser().getId(),
                survey.getOrder() != null ? survey.getOrder().getId() : null,
                survey.getOverallRating(),
                survey.getProductQuality(),
                survey.getDeliverySpeed(),
                survey.getCustomerService(),
                survey.getComments(),
                survey.getCreatedAt(),
                survey.getInvitationSentAt(),
                survey.getIsInvitationSent(),
                survey.getSubmittedAt(),
                survey.getIsSubmitted(),
                null, // Don't expose token in response
                survey.getAverageRating()
        );
    }
    @Override
    public List<SurveyResponse> getAllSurveys() {
        return surveyRepository.findAllByOrderByCreatedAtDesc().stream()
                .filter(Survey::getIsSubmitted)
                .map(survey -> new SurveyResponse(
                        survey.getId(),
                        survey.getUser().getId(),
                        survey.getOrder() != null ? survey.getOrder().getId() : null,
                        survey.getOverallRating(),
                        survey.getProductQuality(),
                        survey.getDeliverySpeed(),
                        survey.getCustomerService(),
                        survey.getComments(),
                        survey.getCreatedAt(),
                        survey.getInvitationSentAt(),
                        survey.getIsInvitationSent(),
                        survey.getSubmittedAt(),
                        survey.getIsSubmitted(),
                        null, // Don't expose token in response
                        survey.getAverageRating()
                ))
                .toList();
    }
    @Override
    public boolean hasUserSubmittedSurvey(String userEmail, Long orderId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return surveyRepository.findByUserAndOrder(user, order)
                .map(Survey::getIsSubmitted)
                .orElse(false);
    }
    @Override
    @Transactional
    public void sendSurveyInvitation(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        if (order.getStatus() != OrderStatus.DELIVERED) {
            log.warn("Cannot send survey invitation for Order ID: {} - Status is not DELIVERED", orderId);
            return;
        }
        if (hasSurveyInvitationBeenSent(orderId)) {
            log.info("Survey invitation already sent for Order ID: {}", orderId);
            return;
        }
        try {
            String invitationToken = UUID.randomUUID().toString();
            Survey surveyInvitation = Survey.builder()
                    .user(order.getUser())
                    .order(order)
                    .invitationToken(invitationToken)
                    .invitationSentAt(LocalDateTime.now())
                    .isInvitationSent(true)
                    .isSubmitted(false)
                    .createdAt(LocalDateTime.now())
                    .build();
            surveyRepository.save(surveyInvitation);
            mailService.sendSurveyInvitation(order.getUser().getEmail(), orderId);
            log.info("Survey invitation sent successfully for Order ID: {} to User: {}", 
                    orderId, order.getUser().getEmail());
        } catch (Exception e) {
            log.error("Failed to send survey invitation for Order ID: {} - Error: {}", 
                    orderId, e.getMessage(), e);
            throw new RuntimeException("Failed to send survey invitation", e);
        }
    }
    @Override
    public boolean hasSurveyInvitationBeenSent(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        return surveyRepository.findByOrder(order)
                .map(Survey::getIsInvitationSent)
                .orElse(false);
    }
    @Override
    public SurveyResponse getSurveyByToken(String token) {
        Survey survey = surveyRepository.findByInvitationToken(token)
                .orElseThrow(() -> new RuntimeException("Survey invitation not found"));
        return new SurveyResponse(
                survey.getId(),
                survey.getUser().getId(),
                survey.getOrder() != null ? survey.getOrder().getId() : null,
                survey.getOverallRating(),
                survey.getProductQuality(),
                survey.getDeliverySpeed(),
                survey.getCustomerService(),
                survey.getComments(),
                survey.getCreatedAt(),
                survey.getInvitationSentAt(),
                survey.getIsInvitationSent(),
                survey.getSubmittedAt(),
                survey.getIsSubmitted(),
                survey.getInvitationToken(), // Include token for validation
                survey.getAverageRating()
        );
    }
}
