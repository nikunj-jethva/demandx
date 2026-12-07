package com.demandx.backend.controller;

import com.demandx.backend.service.ActivityService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ActivityController {

    private final ActivityService service;

    // Customers only (see SecurityConfig)
    @GetMapping("/customer/activity")
    public Map<String, Object> activity(Authentication auth) {
        return service.forCustomer(auth.getName());
    }
}