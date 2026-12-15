package ems_backend.service;

import ems_backend.dto.CreateUserRequest;
import ems_backend.dto.UserDto;
import ems_backend.entity.Role;
import ems_backend.entity.User;
import ems_backend.exception.ConflictException;
import ems_backend.repository.UserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class UserServiceImplTest {

    @Mock
    private UserRepository userRepository;

    @Mock
    private PasswordEncoder passwordEncoder;

    @InjectMocks
    private UserServiceImpl userService;

    @Test
    void getAllUsers_returnsMappedDtos() {
        when(userRepository.findAllByOrderByIdAsc()).thenReturn(List.of(
                new User(1L, "admin", "admin@ems.local", "System Admin", "pw", Role.ADMIN)
        ));

        List<UserDto> users = userService.getAllUsers();

        assertEquals(1, users.size());
        assertEquals("admin", users.get(0).getUsername());
        assertEquals(Role.ADMIN, users.get(0).getRole());
    }

    @Test
    void createUser_savesWithRequestedRole() {
        CreateUserRequest request = new CreateUserRequest("hr2", "hr2@ems.local", "HR Two", "pass123", Role.HR_MANAGER);
        when(userRepository.existsByUsernameIgnoreCase("hr2")).thenReturn(false);
        when(userRepository.existsByEmailIgnoreCase("hr2@ems.local")).thenReturn(false);
        when(passwordEncoder.encode("pass123")).thenReturn("hashed");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(2L);
            return u;
        });

        UserDto result = userService.createUser(request);

        assertEquals(2L, result.getId());
        assertEquals(Role.HR_MANAGER, result.getRole());
    }

    @Test
    void updateUserRole_updatesAndReturnsDto() {
        User existing = new User(3L, "emp1", "emp1@ems.local", "Emp One", "pw", Role.EMPLOYEE);
        when(userRepository.findById(3L)).thenReturn(Optional.of(existing));
        when(userRepository.save(existing)).thenReturn(existing);

        UserDto updated = userService.updateUserRole(3L, Role.HR_MANAGER, "admin");

        assertEquals(Role.HR_MANAGER, updated.getRole());
    }

    @Test
    void updateUserRole_throwsConflictWhenChangingOwnRole() {
        User existing = new User(1L, "admin", "admin@ems.local", "System Admin", "pw", Role.ADMIN);
        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));

        assertThrows(ConflictException.class, () -> userService.updateUserRole(1L, Role.EMPLOYEE, "admin"));
    }

    @Test
    void updateUserRole_throwsConflictWhenDemotingLastAdmin() {
        User existing = new User(1L, "admin", "admin@ems.local", "System Admin", "pw", Role.ADMIN);
        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(userRepository.countByRole(Role.ADMIN)).thenReturn(1L);

        assertThrows(ConflictException.class, () -> userService.updateUserRole(1L, Role.HR_MANAGER, "otheradmin"));
    }

    @Test
    void deleteUser_throwsConflictWhenDeletingOwnAccount() {
        User existing = new User(1L, "admin", "admin@ems.local", "System Admin", "pw", Role.ADMIN);
        when(userRepository.findById(1L)).thenReturn(Optional.of(existing));

        assertThrows(ConflictException.class, () -> userService.deleteUser(1L, "admin"));
    }

    @Test
    void deleteUser_deletesOtherAccount() {
        User existing = new User(2L, "emp", "emp@ems.local", "Employee", "pw", Role.EMPLOYEE);
        when(userRepository.findById(2L)).thenReturn(Optional.of(existing));

        userService.deleteUser(2L, "admin");

        verify(userRepository).deleteById(2L);
    }
}
