package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.UserAddressRequest;
import com.myshop.electronicsstorebackend.dto.UserAddressResponse;
import java.util.List;
public interface IUserAddressService {
    UserAddressResponse saveAddress(String userEmail, UserAddressRequest request);
    List<UserAddressResponse> getUserAddresses(String userEmail);
    UserAddressResponse updateAddress(String userEmail, Long addressId, UserAddressRequest request);
    void deleteAddress(String userEmail, Long addressId);
    UserAddressResponse setDefaultAddress(String userEmail, Long addressId);
}
