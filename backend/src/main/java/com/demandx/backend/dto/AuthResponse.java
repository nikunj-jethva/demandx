package com.demandx.backend.dto;

// What the backend sends back after a successful register or login.
// It never includes the password.
public record AuthResponse(
        String token,
        String id,
        String fullName,
        String email,
        String role
) {
}