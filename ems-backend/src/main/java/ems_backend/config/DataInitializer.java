package ems_backend.config;

import ems_backend.entity.Role;
import ems_backend.entity.User;
import ems_backend.repository.UserRepository;
import lombok.AllArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@AllArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUser("admin", "admin@ems.local", "System Admin", "admin123", Role.ADMIN);
        seedUser("hrmanager", "hr@ems.local", "HR Manager", "hr1234", Role.HR_MANAGER);
        seedUser("employee", "employee@ems.local", "John Employee", "emp123", Role.EMPLOYEE);
    }

    private void seedUser(String username, String email, String fullName, String rawPassword, Role role) {
        if (userRepository.existsByUsernameIgnoreCase(username) || userRepository.existsByEmailIgnoreCase(email)) {
            return;
        }
        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setFullName(fullName);
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setRole(role);
        userRepository.save(user);
    }
}
