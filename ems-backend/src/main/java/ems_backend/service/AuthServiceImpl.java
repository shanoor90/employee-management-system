package ems_backend.service;

import ems_backend.dto.AuthResponse;
import ems_backend.dto.LoginRequest;
import ems_backend.dto.RegisterRequest;
import ems_backend.dto.UserDto;
import ems_backend.entity.Role;
import ems_backend.entity.User;
import ems_backend.exception.ConflictException;
import ems_backend.exception.ResourceNotFoundException;
import ems_backend.repository.UserRepository;
import ems_backend.security.JwtService;
import lombok.AllArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@AllArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;

    @Override
    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest request) {
        String username = requireNonBlank(request != null ? request.getUsername() : null, "Username is required.");
        String password = requireNonBlank(request != null ? request.getPassword() : null, "Password is required.");

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(username, password)
        );

        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, user.getUsername(), user.getEmail(), user.getFullName(), user.getRole());
    }

    @Override
    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("Registration payload is required.");
        }
        String username = requireNonBlank(request.getUsername(), "Username is required.");
        String email = requireNonBlank(request.getEmail(), "Email is required.").toLowerCase();
        String fullName = requireNonBlank(request.getFullName(), "Full name is required.");
        String password = requireNonBlank(request.getPassword(), "Password is required.");

        if (password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username is already taken: " + username);
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email is already registered: " + email);
        }

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setFullName(fullName);
        user.setPassword(passwordEncoder.encode(password));
        user.setRole(Role.EMPLOYEE);

        User saved = userRepository.save(user);
        String token = jwtService.generateToken(saved);
        return new AuthResponse(token, saved.getUsername(), saved.getEmail(), saved.getFullName(), saved.getRole());
    }

    @Override
    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String username) {
        User user = userRepository.findByUsernameIgnoreCase(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + username));
        return new UserDto(user.getId(), user.getUsername(), user.getEmail(), user.getFullName(), user.getRole());
    }

    private String requireNonBlank(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(message);
        }
        return value.trim();
    }
}
