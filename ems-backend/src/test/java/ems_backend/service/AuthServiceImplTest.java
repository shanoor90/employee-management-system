package ems_backend.service;

import ems_backend.dto.AuthResponse;
import ems_backend.dto.LoginRequest;
import ems_backend.dto.RegisterRequest;
import ems_backend.entity.Role;
import ems_backend.entity.User;
import ems_backend.exception.ConflictException;
import ems_backend.repository.UserRepository;
import ems_backend.security.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @Mock
    private JwtService jwtService;

    @Mock
    private AuthenticationManager authenticationManager;

    @InjectMocks
    private AuthServiceImpl authService;

    @Test
    void login_authenticatesAndReturnsToken() {
        User user = new User(1L, "hrmanager", "hr@ems.local", "HR Manager", "encoded", Role.HR_MANAGER);
        when(userRepository.findByUsernameIgnoreCase("hrmanager")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(user)).thenReturn("jwt-token-123");

        AuthResponse response = authService.login(new LoginRequest("hrmanager", "hr1234"));

        verify(authenticationManager).authenticate(any(UsernamePasswordAuthenticationToken.class));
        assertEquals("jwt-token-123", response.getToken());
        assertEquals("hrmanager", response.getUsername());
        assertEquals(Role.HR_MANAGER, response.getRole());
    }

    @Test
    void register_assignsEmployeeRoleAndEncodesPassword() {
        RegisterRequest request = new RegisterRequest("jdoe", "JDOE@ems.local", "Jane Doe", "secret12");
        when(userRepository.existsByUsernameIgnoreCase("jdoe")).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase("jdoe@ems.local")).thenReturn(false);
        when(passwordEncoder.encode("secret12")).thenReturn("bcrypt-hash");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User saved = invocation.getArgument(0);
            saved.setId(5L);
            return saved;
        });
        when(jwtService.generateToken(any(User.class))).thenReturn("new-jwt");

        AuthResponse response = authService.register(request);

        assertEquals(Role.EMPLOYEE, response.getRole());
        assertEquals("jdoe@ems.local", response.getEmail());
        assertEquals("new-jwt", response.getToken());
    }

    @Test
    void register_throwsConflictWhenUsernameExists() {
        RegisterRequest request = new RegisterRequest("admin", "other@ems.local", "Other", "secret12");
        when(userRepository.existsByUsernameIgnoreCase("admin")).thenReturn(true);

        assertThrows(ConflictException.class, () -> authService.register(request));
    }

    @Test
    void register_throwsIllegalArgumentWhenPasswordTooShort() {
        RegisterRequest request = new RegisterRequest("newuser", "new@ems.local", "New User", "123");

        assertThrows(IllegalArgumentException.class, () -> authService.register(request));
    }
}
