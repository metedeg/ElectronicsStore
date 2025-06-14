package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.entity.RefreshToken;
import com.myshop.electronicsstorebackend.entity.Role;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.entity.Order;
import com.myshop.electronicsstorebackend.entity.Cart;
import com.myshop.electronicsstorebackend.entity.ShippingAddress;
import com.myshop.electronicsstorebackend.entity.Survey;
import com.myshop.electronicsstorebackend.entity.UserAddress;
import com.myshop.electronicsstorebackend.entity.Notification;
import com.myshop.electronicsstorebackend.entity.Review;
import com.myshop.electronicsstorebackend.entity.SupportTicket;
import com.myshop.electronicsstorebackend.entity.EmailVerificationToken;
import com.myshop.electronicsstorebackend.entity.PasswordResetToken;
import com.myshop.electronicsstorebackend.entity.PhoneOtpCode;
import com.myshop.electronicsstorebackend.repository.RefreshTokenRepository;
import com.myshop.electronicsstorebackend.repository.RoleRepository;
import com.myshop.electronicsstorebackend.repository.WishlistRepository;
import com.myshop.electronicsstorebackend.repository.SurveyRepository;
import com.myshop.electronicsstorebackend.repository.UserAddressRepository;
import com.myshop.electronicsstorebackend.repository.CartRepository;
import com.myshop.electronicsstorebackend.repository.OrderRepository;
import com.myshop.electronicsstorebackend.repository.ShippingAddressRepository;
import com.myshop.electronicsstorebackend.repository.NotificationRepository;
import com.myshop.electronicsstorebackend.repository.ReviewRepository;
import com.myshop.electronicsstorebackend.repository.SupportTicketRepository;
import com.myshop.electronicsstorebackend.repository.EmailVerificationTokenRepository;
import com.myshop.electronicsstorebackend.repository.PasswordResetTokenRepository;
import com.myshop.electronicsstorebackend.repository.PhoneOtpCodeRepository;
import com.myshop.electronicsstorebackend.service.JwtService;
import com.myshop.electronicsstorebackend.dto.*;
import com.myshop.electronicsstorebackend.mapper.UserMapper;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import com.myshop.electronicsstorebackend.service.IUserService;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;
import java.util.Optional;
@Service
@RequiredArgsConstructor
public class UserServiceImpl implements IUserService {
    private static final Logger logger = LoggerFactory.getLogger(UserServiceImpl.class);
    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final RefreshTokenRepository refreshTokenRepository;
    private final UserMapper userMapper;
    private final JwtService jwtService;
    private final BCryptPasswordEncoder passwordEncoder;
    private final WishlistRepository wishlistRepository;
    private final SurveyRepository surveyRepository;
    private final UserAddressRepository userAddressRepository;
    private final CartRepository cartRepository;
    private final OrderRepository orderRepository;
    private final ShippingAddressRepository shippingAddressRepository;
    private final NotificationRepository notificationRepository;
    private final ReviewRepository reviewRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final EmailVerificationTokenRepository emailVerificationTokenRepository;
    private final PasswordResetTokenRepository passwordResetTokenRepository;
    private final PhoneOtpCodeRepository phoneOtpCodeRepository;
    @Override
    @Transactional
    public UserResponse registerUser(UserRegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already in use");
        }
        Role defaultRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Default role not found"));
        User newUser = User.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .phone(request.phone())
                .passwordHash(passwordEncoder.encode(request.password()))
                .dateJoined(LocalDateTime.now())
                .enabled(false) // Requires email verification
                .build();
        newUser.getRoles().add(defaultRole);
        User savedUser = userRepository.save(newUser);
        UserResponse userResponse = userMapper.toUserResponse(savedUser);
        logger.info("User registered successfully: {}", request.email());
        return userResponse;
    }
    @Override
    @Transactional
    public UserResponse registerUser(UserRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already in use");
        }
        Role defaultRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new RuntimeException("Default role not found"));
        User newUser = User.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .phone(request.phone())
                .dateJoined(LocalDateTime.now())
                .enabled(true)
                .build();
        newUser.getRoles().add(defaultRole);
        User savedUser = userRepository.save(newUser);
        UserResponse userResponse = userMapper.toUserResponse(savedUser);
        logger.info("User registered successfully: {}", request.email());
        return userResponse;
    }
    @Override
    @Transactional
    public UserResponse registerAdmin(UserRegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already in use");
        }
        Role adminRole = roleRepository.findByName("ADMIN")
                .orElseThrow(() -> new RuntimeException("Admin role not found"));
        User newUser = User.builder()
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .phone(request.phone())
                .passwordHash(passwordEncoder.encode(request.password()))
                .dateJoined(LocalDateTime.now())
                .enabled(true) // Admin accounts are enabled by default
                .build();
        newUser.getRoles().add(adminRole);
        User savedUser = userRepository.save(newUser);
        UserResponse userResponse = userMapper.toUserResponse(savedUser);
        logger.info("Admin registered successfully: {}", request.email());
        return userResponse;
    }
    @Override
    @Transactional
    public UserLoginResponse loginUser(UserLoginRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        if (!user.getEnabled()) {
            throw new IllegalArgumentException("Account not activated");
        }
        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new IllegalArgumentException("Invalid credentials");
        }
        List<RefreshToken> oldTokens = refreshTokenRepository.findAllByUser(user);
        oldTokens.forEach(token -> token.setRevoked(true));
        refreshTokenRepository.saveAll(oldTokens);
        String accessToken = jwtService.generateToken(user);
        String refreshTokenValue = jwtService.generateRefreshToken(user);
        RefreshToken refreshToken = RefreshToken.builder()
                .token(refreshTokenValue)
                .user(user)
                .expiryDate(Instant.now().plusSeconds(7 * 24 * 60 * 60)) // 7 gün
                .revoked(false)
                .build();
        refreshTokenRepository.save(refreshToken);
        UserResponse userResponse = userMapper.toUserResponse(user);
        logger.info("User logged in successfully: {}", request.email());
        return new UserLoginResponse(accessToken, refreshTokenValue, userResponse);
    }
    @Override
    public UserResponse getUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return userMapper.toUserResponse(user);
    }
    @Override
    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return userMapper.toUserResponse(user);
    }
    @Override
    @Transactional
    public UserResponse updateUserProfile(Long userId, UserProfileUpdateRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setFirstName(request.firstName());
        user.setLastName(request.lastName());
        user.setPhone(request.phone());
        User updatedUser = userRepository.save(user);
        UserResponse userResponse = userMapper.toUserResponse(updatedUser);
        logger.info("User profile updated: {}", user.getEmail());
        return userResponse;
    }
    @Override
    @Transactional
    public void enableUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setEnabled(true);
        userRepository.save(user);
        logger.info("User enabled: {}", user.getEmail());
    }
    @Override
    @Transactional
    public void disableUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        user.setEnabled(false);
        userRepository.save(user);
        logger.info("User disabled: {}", user.getEmail());
    }
    @Override
    @Transactional
    public void deleteUser(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        boolean isAdmin = user.getRoles().stream()
                .anyMatch(role -> role.getName().equals("ADMIN"));
        if (isAdmin) {
            throw new IllegalArgumentException("Cannot delete admin users");
        }
        try {
            List<RefreshToken> tokens = refreshTokenRepository.findAllByUser(user);
            refreshTokenRepository.deleteAll(tokens);
            List<EmailVerificationToken> emailTokens = emailVerificationTokenRepository.findByUser(user);
            if (!emailTokens.isEmpty()) {
                emailVerificationTokenRepository.deleteAll(emailTokens);
            }
            List<PasswordResetToken> passwordTokens = passwordResetTokenRepository.findByUser(user);
            if (!passwordTokens.isEmpty()) {
                passwordResetTokenRepository.deleteAll(passwordTokens);
            }
            List<PhoneOtpCode> otpCodes = phoneOtpCodeRepository.findByUser(user);
            if (!otpCodes.isEmpty()) {
                phoneOtpCodeRepository.deleteAll(otpCodes);
            }
            wishlistRepository.deleteByUser(user);
            surveyRepository.findByUser(user).ifPresent(survey -> {
                surveyRepository.delete(survey);
            });
            List<UserAddress> userAddresses = userAddressRepository.findByUser(user);
            if (!userAddresses.isEmpty()) {
                userAddressRepository.deleteAll(userAddresses);
            }
            Optional<Cart> cart = cartRepository.findByUser(user);
            cart.ifPresent(cartRepository::delete);
            List<Notification> notifications = notificationRepository.findByUser(user);
            if (!notifications.isEmpty()) {
                notificationRepository.deleteAll(notifications);
            }
            List<Review> reviews = reviewRepository.findByUserId(user.getId());
            if (!reviews.isEmpty()) {
                reviewRepository.deleteAll(reviews);
            }
            List<SupportTicket> supportTickets = supportTicketRepository.findByUser(user);
            if (!supportTickets.isEmpty()) {
                supportTicketRepository.deleteAll(supportTickets);
            }
            List<Order> userOrders = orderRepository.findByUser(user);
            if (!userOrders.isEmpty()) {
                orderRepository.deleteAll(userOrders);
            }
            userRepository.delete(user);
            logger.info("User deleted successfully: {}", user.getEmail());
        } catch (Exception e) {
            logger.error("Error deleting user {}: {}", user.getEmail(), e.getMessage());
            throw new RuntimeException("Failed to delete user: " + e.getMessage());
        }
    }
    @Override
    public List<UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(userMapper::toUserResponse)
                .collect(Collectors.toList());
    }
    @Override
    public List<UserResponse> getActiveUsers() {
        return userRepository.findByEnabledTrue().stream()
                .map(userMapper::toUserResponse)
                .collect(Collectors.toList());
    }
    @Override
    public List<UserResponse> getInactiveUsers() {
        return userRepository.findByEnabledFalse().stream()
                .map(userMapper::toUserResponse)
                .collect(Collectors.toList());
    }
    @Override
    public List<UserResponse> getUsersByRole(String roleName) {
        return userRepository.findByRoleName(roleName).stream()
                .map(userMapper::toUserResponse)
                .collect(Collectors.toList());
    }
    @Override
    @Transactional
    public String generateNewAccessToken(String refreshTokenValue) {
        RefreshToken token = refreshTokenRepository.findByToken(refreshTokenValue)
                .orElseThrow(() -> new RuntimeException("Refresh token not found"));
        if (token.getRevoked() || token.getExpiryDate().isBefore(Instant.now())) {
            throw new RuntimeException("Invalid or expired token");
        }
        User user = token.getUser();
        return jwtService.generateToken(user);
    }
    @Override
    @Transactional
    public void revokeAllUserTokens(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        List<RefreshToken> tokens = refreshTokenRepository.findAllByUser(user);
        tokens.forEach(token -> token.setRevoked(true));
        refreshTokenRepository.saveAll(tokens);
        logger.info("All tokens revoked for user: {}", user.getEmail());
    }
    @Override
    public boolean authenticateWithOtp(String email, String otpCode) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalArgumentException("User not found"));
        return true; // Should implement proper OTP validation
    }
    @Override
    public long getActiveUserCount() {
        return userRepository.countActiveUsers();
    }
    @Override
    public long getInactiveUserCount() {
        return userRepository.countInactiveUsers();
    }
    @Override
    @Transactional
    public void logout(String token) {
        try {
            String email = jwtService.extractUsername(token);
            User user = userRepository.findByEmail(email)
                    .orElseThrow(() -> new IllegalArgumentException("User not found"));
            List<RefreshToken> tokens = refreshTokenRepository.findAllByUser(user);
            tokens.forEach(refreshToken -> refreshToken.setRevoked(true));
            refreshTokenRepository.saveAll(tokens);
            logger.info("User logged out successfully: {}", email);
        } catch (Exception e) {
            logger.error("Error during logout: {}", e.getMessage());
            throw new RuntimeException("Logout failed");
        }
    }
}
