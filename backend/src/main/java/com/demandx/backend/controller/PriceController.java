package com.demandx.backend.controller;

import com.demandx.backend.service.PriceService;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class PriceController {

    private final PriceService service;

    public record VoteRequest(@NotNull(message = "Choose a price.") @Positive(message = "Choose a price.") Double price) {}

    // ---- Logged-in users (see SecurityConfig: everything else needs a login) ----

    @GetMapping("/price-votes/{productId}/mine")
    public Map<String, Object> mine(Authentication auth, @PathVariable String productId) {
        return service.mine(auth.getName(), productId);
    }

    @PutMapping("/price-votes/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void vote(Authentication auth,
                     @PathVariable String productId,
                     @Valid @RequestBody VoteRequest request) {
        service.vote(auth.getName(), productId, request.price());
    }

    @DeleteMapping("/price-votes/{productId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(Authentication auth, @PathVariable String productId) {
        service.remove(auth.getName(), productId);
    }

    // ---- Entrepreneurs only (see SecurityConfig) ----

    @GetMapping("/entrepreneur/price-results")
    public List<Map<String, Object>> results(Authentication auth) {
        return service.resultsForOwner(auth.getName());
    }
}