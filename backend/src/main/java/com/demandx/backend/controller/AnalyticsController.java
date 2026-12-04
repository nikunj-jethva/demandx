package com.demandx.backend.controller;

import com.demandx.backend.service.AnalyticsService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/entrepreneur/analytics")
@RequiredArgsConstructor
public class AnalyticsController {

    private final AnalyticsService service;

    @GetMapping("/overview")
    public Map<String, Object> overview(Authentication auth) {
        return service.overview(auth.getName());
    }

    @GetMapping("/feedback")
    public List<Map<String, Object>> feedback(Authentication auth) {
        return service.feedbackFeed(auth.getName());
    }
}