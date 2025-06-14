package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.UserLoginResponse;

public interface IPhoneOtpService {
    void sendOtpToPhone(String email);
    boolean verifyOtp(String email, String otp);
    UserLoginResponse verifyOtpAndLogin(String email, String otp);
}
