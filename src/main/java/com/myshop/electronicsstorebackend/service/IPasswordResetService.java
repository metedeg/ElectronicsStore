package com.myshop.electronicsstorebackend.service;
public interface IPasswordResetService {
    void initiateReset(String email);
    void resetPassword(String token, String newPassword);
}
