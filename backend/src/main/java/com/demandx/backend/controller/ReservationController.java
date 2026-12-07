package com.demandx.backend.controller;

import com.demandx.backend.service.ReservationService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReservationController {

    private final ReservationService service;

    public record OrderRequest(@NotBlank String productId) {}

    public record VerifyRequest(
            @NotBlank String orderId,
            @NotBlank String paymentId,
            @NotBlank String signature) {}

    // ---- Public (GET /api/products/** is open in SecurityConfig) ----

    @GetMapping("/products/{id}/reservations")
    public Map<String, Long> paidCount(@PathVariable String id) {
        return Map.of("paid", service.paidCount(id));
    }

    // ---- Logged-in users ----

    @PostMapping("/reservations/order")
    public Map<String, Object> createOrder(Authentication auth, @Valid @RequestBody OrderRequest request) {
        return service.createOrder(auth.getName(), request.productId());
    }

    @PostMapping("/reservations/verify")
    public Map<String, Object> verify(Authentication auth, @Valid @RequestBody VerifyRequest request) {
        return service.verify(auth.getName(), request.orderId(), request.paymentId(), request.signature());
    }

    @GetMapping("/reservations/{productId}/mine")
    public Map<String, Boolean> mine(Authentication auth, @PathVariable String productId) {
        return Map.of("reserved", service.hasReserved(auth.getName(), productId));
    }

    // ---- Entrepreneurs only (see SecurityConfig) ----

    @GetMapping("/entrepreneur/reservations")
    public List<Map<String, Object>> forFounder(Authentication auth) {
        return service.forOwner(auth.getName());
    }
}