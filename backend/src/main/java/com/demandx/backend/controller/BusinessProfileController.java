package com.demandx.backend.controller;

import com.demandx.backend.service.BusinessProfileService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class BusinessProfileController {

    private final BusinessProfileService service;

    public record ProfileRequest(
            @Size(max = 60, message = "Use at most 60 characters for the brand name.") String brandName,
            @Size(max = 400, message = "Use at most 400 characters for the about text.") String about,
            @Size(max = 60, message = "Use at most 60 characters for the city.") String businessCity) {}

    // Entrepreneurs only (see SecurityConfig)
    @GetMapping("/entrepreneur/profile")
    public Map<String, Object> get(Authentication auth) {
        return service.get(auth.getName());
    }

    @PutMapping("/entrepreneur/profile")
    public Map<String, Object> update(Authentication auth, @Valid @RequestBody ProfileRequest request) {
        return service.update(auth.getName(), request.brandName(), request.about(), request.businessCity());
    }
}