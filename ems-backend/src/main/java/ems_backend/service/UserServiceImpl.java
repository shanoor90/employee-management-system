package ems_backend.service;

import ems_backend.dto.CreateUserRequest;
import ems_backend.dto.UserDto;
import ems_backend.entity.Role;
import ems_backend.entity.User;
import ems_backend.exception.ConflictException;
import ems_backend.exception.ResourceNotFoundException;
import ems_backend.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@AllArgsConstructor
public class UserServiceImpl implements UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional(readOnly = true)
    public List<UserDto> getAllUsers() {
        return userRepository.findAllByOrderByIdAsc().stream()
                .map(this::toDto)
                .toList();
    }

    @Override
    @Transactional
    public UserDto createUser(CreateUserRequest request) {
        if (request == null) {
            throw new IllegalArgumentException("User payload is required.");
        }
        String username = requireNonBlank(request.getUsername(), "Username is required.");
        String email = requireNonBlank(request.getEmail(), "Email is required.").toLowerCase(Locale.ROOT);
        String fullName = requireNonBlank(request.getFullName(), "Full name is required.");
        String password = requireNonBlank(request.getPassword(), "Password is required.");
        if (password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters.");
        }
        if (request.getRole() == null) {
            throw new IllegalArgumentException("Role is required.");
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
        user.setRole(request.getRole());

        return toDto(userRepository.save(user));
    }

    @Override
    @Transactional
    public UserDto updateUserRole(Long userId, Role role, String currentUsername) {
        if (role == null) {
            throw new IllegalArgumentException("Role is required.");
        }
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User does not exist with id: " + userId));
        if (currentUsername != null
                && user.getUsername().equalsIgnoreCase(currentUsername)
                && user.getRole() != role) {
            throw new ConflictException("You cannot change your own role.");
        }
        if (user.getRole() == Role.ADMIN
                && role != Role.ADMIN
                && userRepository.countByRole(Role.ADMIN) <= 1) {
            throw new ConflictException("Cannot demote the last remaining administrator.");
        }
        user.setRole(role);
        return toDto(userRepository.save(user));
    }

    @Override
    @Transactional
    public void deleteUser(Long userId, String currentUsername) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User does not exist with id: " + userId));
        if (currentUsername != null && user.getUsername().equalsIgnoreCase(currentUsername)) {
            throw new ConflictException("You cannot delete your own account.");
        }
        userRepository.deleteById(userId);
    }

    private UserDto toDto(User user) {
        return new UserDto(user.getId(), user.getUsername(), user.getEmail(), user.getFullName(), user.getRole());
    }

    private String requireNonBlank(String value, String message) {
        if (value == null || value.trim().isEmpty()) {
            throw new IllegalArgumentException(message);
        }
        return value.trim();
    }
}
