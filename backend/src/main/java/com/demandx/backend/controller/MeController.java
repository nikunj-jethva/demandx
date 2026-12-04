package com.demandx.backend.controller;

import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class MeController {

    // Any logged-in user can call this
    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        return Map.of(
                "userId", auth.getPrincipal().toString(),
                "roles", auth.getAuthorities().toString());
    }

    // Only entrepreneurs can call this (see SecurityConfig)
    @GetMapping("/entrepreneur/ping")
    public Map<String, String> entrepreneurPing() {
        return Map.of("message", "Hello entrepreneur");
    }
}