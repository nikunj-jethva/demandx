package com.demandx.backend.service;

import com.demandx.backend.dto.AuthResponse;
import com.demandx.backend.dto.LoginRequest;
import com.demandx.backend.dto.RegisterRequest;
import com.demandx.backend.model.Role;
import com.demandx.backend.model.User;
import com.demandx.backend.repository.UserRepository;
import com.demandx.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthResponse register(RegisterRequest req) {
        if (req.accountType() == null) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Choose Customer or Entrepreneur.");
        }

        String email = req.email().trim().toLowerCase();
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        User user = User.builder()
                .fullName(req.fullName().trim())
                .email(email)
                .passwordHash(encoder.encode(req.password()))
                .role(Role.valueOf(req.accountType()))
                .createdAt(Instant.now())
                .build();

        return toResponse(users.save(user));
    }

    public AuthResponse login(LoginRequest req) {
        String email = req.email().trim().toLowerCase();

        // Same message for "no such email" and "wrong password", so nobody can probe which emails exist
        User user = users.findByEmail(email)
                .filter(u -> encoder.matches(req.password(), u.getPasswordHash()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Incorrect email or password."));

        return toResponse(user);
    }

    private AuthResponse toResponse(User user) {
        String token = jwt.generateToken(user.getId(), user.getEmail(), user.getRole().name());
        return new AuthResponse(token, user.getId(), user.getFullName(), user.getEmail(), user.getRole().name());
    }
}
