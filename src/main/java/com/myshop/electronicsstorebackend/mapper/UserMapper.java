package com.myshop.electronicsstorebackend.mapper;
import com.myshop.electronicsstorebackend.entity.Role;
import com.myshop.electronicsstorebackend.entity.User;
import com.myshop.electronicsstorebackend.dto.UserResponse;
import org.springframework.stereotype.Component;
import java.util.Set;
import java.util.stream.Collectors;
@Component
public class UserMapper {
    public UserResponse toUserResponse(User user) {
        if (user == null) {
            return null;
        }
        String roleName = user.getRoles().stream()
                .map(Role::getName)
                .findFirst()
                .orElse("ROLE_USER");
        return new UserResponse(
                user.getId(),
                user.getFirstName(),
                user.getLastName(),
                user.getEmail(),
                user.getPhone(),
                user.getEnabled(),
                roleName,
                user.getDateJoined()
        );
    }
}
