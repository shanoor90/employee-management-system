package ems_backend.security;

import ems_backend.entity.Role;
import ems_backend.entity.User;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtServiceTest {

    private static final String TEST_SECRET = "test-secret-key-at-least-32-bytes-long-12345";

    @Test
    void generateAndValidateToken_succeedsForMatchingUser() {
        JwtService jwtService = new JwtService(new ObjectMapper(), TEST_SECRET, 60_000L);
        User user = new User(1L, "admin", "admin@ems.local", "System Admin", "hashed", Role.ADMIN);

        String token = jwtService.generateToken(user);

        assertEquals("admin", jwtService.extractUsername(token));

        UserDetails matchingUser = new org.springframework.security.core.userdetails.User(
                "admin", "hashed", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));
        UserDetails otherUser = new org.springframework.security.core.userdetails.User(
                "employee", "hashed", List.of(new SimpleGrantedAuthority("ROLE_EMPLOYEE")));

        assertTrue(jwtService.isTokenValid(token, matchingUser));
        assertFalse(jwtService.isTokenValid(token, otherUser));
    }

    @Test
    void tamperedToken_failsVerification() {
        JwtService jwtService = new JwtService(new ObjectMapper(), TEST_SECRET, 60_000L);
        User user = new User(1L, "admin", "admin@ems.local", "System Admin", "hashed", Role.ADMIN);

        String token = jwtService.generateToken(user);
        String tampered = token.substring(0, token.length() - 2) + "xx";

        UserDetails matchingUser = new org.springframework.security.core.userdetails.User(
                "admin", "hashed", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        assertFalse(jwtService.isTokenValid(tampered, matchingUser));
        assertThrows(IllegalArgumentException.class, () -> jwtService.extractUsername(tampered));
    }

    @Test
    void expiredToken_isRejected() {
        JwtService jwtService = new JwtService(new ObjectMapper(), TEST_SECRET, -10_000L);
        User user = new User(1L, "admin", "admin@ems.local", "System Admin", "hashed", Role.ADMIN);

        String token = jwtService.generateToken(user);
        UserDetails matchingUser = new org.springframework.security.core.userdetails.User(
                "admin", "hashed", List.of(new SimpleGrantedAuthority("ROLE_ADMIN")));

        assertFalse(jwtService.isTokenValid(token, matchingUser));
    }
}
