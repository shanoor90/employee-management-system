package ems_backend.service;

import ems_backend.dto.AuthResponse;
import ems_backend.dto.LoginRequest;
import ems_backend.dto.RegisterRequest;
import ems_backend.dto.UserDto;

public interface AuthService {
    AuthResponse login(LoginRequest request);

    AuthResponse register(RegisterRequest request);

    UserDto getCurrentUser(String username);
}
