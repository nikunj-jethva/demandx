package com.demandx.backend.controller;

import com.demandx.backend.service.LocationService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class LocationController {

    private final LocationService service;

    // Entrepreneurs only (see SecurityConfig)
    @GetMapping("/entrepreneur/location-results")
    public List<Map<String, Object>> results(Authentication auth) {
        return service.resultsForOwner(auth.getName());
    }
}