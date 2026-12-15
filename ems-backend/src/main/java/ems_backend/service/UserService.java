package ems_backend.service;

import ems_backend.dto.CreateUserRequest;
import ems_backend.dto.UserDto;
import ems_backend.entity.Role;

import java.util.List;

public interface UserService {
    List<UserDto> getAllUsers();

    UserDto createUser(CreateUserRequest request);

    UserDto updateUserRole(Long userId, Role role, String currentUsername);

    void deleteUser(Long userId, String currentUsername);
}
