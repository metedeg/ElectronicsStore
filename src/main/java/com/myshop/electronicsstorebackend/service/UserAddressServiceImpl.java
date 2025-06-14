package com.myshop.electronicsstorebackend.service;
import com.myshop.electronicsstorebackend.dto.UserAddressRequest;
import com.myshop.electronicsstorebackend.dto.UserAddressResponse;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.entity.UserAddress;
import com.myshop.electronicsstorebackend.repository.UserAddressRepository;
import com.myshop.electronicsstorebackend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
@Service
@RequiredArgsConstructor
public class UserAddressServiceImpl implements IUserAddressService {
    private final UserAddressRepository userAddressRepository;
    private final UserRepository userRepository;
    @Override
    @Transactional
    public UserAddressResponse saveAddress(String userEmail, UserAddressRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserAddress address = UserAddress.builder()
                .user(user)
                .title(request.getTitle())
                .fullName(request.getFullName())
                .phone(request.getPhone())
                .addressLine(request.getAddressLine())
                .city(request.getCity())
                .district(request.getDistrict())
                .postalCode(request.getPostalCode())
                .detailedAddress(request.getDetailedAddress())
                .neighborhood(request.getNeighborhood())
                .street(request.getStreet())
                .build();
        UserAddress savedAddress = userAddressRepository.save(address);
        return mapToResponse(savedAddress);
    }
    @Override
    public List<UserAddressResponse> getUserAddresses(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return userAddressRepository.findByUser(user).stream()
                .map(this::mapToResponse)
                .toList();
    }
    @Override
    @Transactional
    public UserAddressResponse updateAddress(String userEmail, Long addressId, UserAddressRequest request) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserAddress address = userAddressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Address does not belong to user");
        }
        address.setTitle(request.getTitle());
        address.setFullName(request.getFullName());
        address.setPhone(request.getPhone());
        address.setAddressLine(request.getAddressLine());
        address.setCity(request.getCity());
        address.setDistrict(request.getDistrict());
        address.setPostalCode(request.getPostalCode());
        address.setDetailedAddress(request.getDetailedAddress());
        address.setNeighborhood(request.getNeighborhood());
        address.setStreet(request.getStreet());
        UserAddress savedAddress = userAddressRepository.save(address);
        return mapToResponse(savedAddress);
    }
    @Override
    @Transactional
    public void deleteAddress(String userEmail, Long addressId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserAddress address = userAddressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Address does not belong to user");
        }
        userAddressRepository.delete(address);
    }
    @Override
    @Transactional
    public UserAddressResponse setDefaultAddress(String userEmail, Long addressId) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        UserAddress address = userAddressRepository.findById(addressId)
                .orElseThrow(() -> new RuntimeException("Address not found"));
        if (!address.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("Address does not belong to user");
        }
        return mapToResponse(address);
    }
    private UserAddressResponse mapToResponse(UserAddress address) {
        return UserAddressResponse.builder()
                .id(address.getId())
                .title(address.getTitle())
                .fullName(address.getFullName())
                .phone(address.getPhone())
                .addressLine(address.getAddressLine())
                .city(address.getCity())
                .district(address.getDistrict())
                .postalCode(address.getPostalCode())
                .detailedAddress(address.getDetailedAddress())
                .neighborhood(address.getNeighborhood())
                .street(address.getStreet())
                .build();
    }
}
