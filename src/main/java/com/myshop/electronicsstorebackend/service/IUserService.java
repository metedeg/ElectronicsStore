package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.*;
import java.util.List;
public interface IUserService {
    UserResponse registerUser(UserRequest request);
    UserResponse registerUser(UserRegisterRequest request);
    UserResponse registerAdmin(UserRegisterRequest request);
    UserLoginResponse loginUser(UserLoginRequest request);
    UserResponse getUserProfile(Long userId);
    UserResponse getUserByEmail(String email);
    UserResponse updateUserProfile(Long userId, UserProfileUpdateRequest request);
    void enableUser(Long userId);
    void disableUser(Long userId);
    void deleteUser(Long userId);
    List<UserResponse> getAllUsers();
    List<UserResponse> getActiveUsers();
    List<UserResponse> getInactiveUsers();
    List<UserResponse> getUsersByRole(String roleName);
    String generateNewAccessToken(String refreshToken);
    void revokeAllUserTokens(Long userId);
    void logout(String token);
    boolean authenticateWithOtp(String email, String otpCode);
    long getActiveUserCount();
    long getInactiveUserCount();
}
