package com.myshop.electronicsstorebackend.controller;
import com.myshop.electronicsstorebackend.dto.ApiResponse;
import com.myshop.electronicsstorebackend.dto.UserAddressRequest;
import com.myshop.electronicsstorebackend.dto.UserAddressResponse;
import com.myshop.electronicsstorebackend.service.IUserAddressService;
import com.myshop.electronicsstorebackend.util.ResponseUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.security.Principal;
import java.util.List;
@RestController
@RequestMapping("/api/user-addresses")
@RequiredArgsConstructor
public class UserAddressController {
    private final IUserAddressService userAddressService;
    @PostMapping
    public ResponseEntity<ApiResponse<UserAddressResponse>> addAddress(
            @RequestBody UserAddressRequest request,
            Principal principal) {
        UserAddressResponse address = userAddressService.saveAddress(principal.getName(), request);
        return ResponseUtil.created("Address added successfully", address);
    }
    @GetMapping
    public ResponseEntity<ApiResponse<List<UserAddressResponse>>> getAddresses(Principal principal) {
        List<UserAddressResponse> addresses = userAddressService.getUserAddresses(principal.getName());
        return ResponseUtil.success("Addresses retrieved successfully", addresses);
    }
    @PutMapping("/{addressId}")
    public ResponseEntity<ApiResponse<UserAddressResponse>> updateAddress(
            @PathVariable Long addressId,
            @RequestBody UserAddressRequest request,
            Principal principal) {
        try {
            UserAddressResponse address = userAddressService.updateAddress(principal.getName(), addressId, request);
            return ResponseUtil.success("Address updated successfully", address);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to update address: " + e.getMessage());
        }
    }
    @DeleteMapping("/{addressId}")
    public ResponseEntity<ApiResponse<String>> deleteAddress(
            @PathVariable Long addressId,
            Principal principal) {
        try {
            userAddressService.deleteAddress(principal.getName(), addressId);
            return ResponseUtil.success("Address deleted successfully", "Address deleted");
        } catch (Exception e) {
            return ResponseUtil.error("Failed to delete address: " + e.getMessage());
        }
    }
    @PutMapping("/{addressId}/default")
    public ResponseEntity<ApiResponse<UserAddressResponse>> setDefaultAddress(
            @PathVariable Long addressId,
            Principal principal) {
        try {
            UserAddressResponse address = userAddressService.setDefaultAddress(principal.getName(), addressId);
            return ResponseUtil.success("Default address set successfully", address);
        } catch (Exception e) {
            return ResponseUtil.error("Failed to set default address: " + e.getMessage());
        }
    }
}
