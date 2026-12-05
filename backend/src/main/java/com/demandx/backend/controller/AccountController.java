package com.demandx.backend.controller;

import com.demandx.backend.dto.AuthResponse;
import com.demandx.backend.dto.ChangePasswordRequest;
import com.demandx.backend.dto.UpdateProfileRequest;
import com.demandx.backend.service.AccountService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.Map;

@RestController
@RequestMapping("/api/account")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService service;

    public record CityRequest(@Size(max = 60, message = "Use at most 60 characters.") String city) {}

    // Any logged-in user (customer, founder or admin)
    @PutMapping("/profile")
    public AuthResponse updateProfile(Authentication auth, @Valid @RequestBody UpdateProfileRequest request) {
        return service.updateName(auth.getName(), request.fullName());
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void changePassword(Authentication auth, @Valid @RequestBody ChangePasswordRequest request) {
        service.changePassword(auth.getName(), request.currentPassword(), request.newPassword());
    }

    @GetMapping("/city")
    public Map<String, String> city(Authentication auth) {
        return Collections.singletonMap("city", service.getCity(auth.getName()));
    }

    @PutMapping("/city")
    public Map<String, String> setCity(Authentication auth, @Valid @RequestBody CityRequest request) {
        return Collections.singletonMap("city", service.setCity(auth.getName(), request.city()));
    }
}