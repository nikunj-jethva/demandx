package com.demandx.backend.controller;

import com.demandx.backend.dto.FeedbackRequest;
import com.demandx.backend.model.ReactionType;
import com.demandx.backend.service.EngagementService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AnonymousAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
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
public class EngagementController {

    private final EngagementService service;

    private static boolean isAdmin(Authentication auth) {
        return auth != null && auth.getAuthorities().stream()
                .anyMatch(a -> "ROLE_ADMIN".equals(a.getAuthority()));
    }

    // ---- Public (GET /api/products/** is open in SecurityConfig) ----

    @GetMapping("/products/{id}/stats")
    public Map<String, Long> stats(@PathVariable String id) {
        return service.stats(id);
    }

    // Public, but if a valid token is sent, each comment says whether the viewer may delete it
    @GetMapping("/products/{id}/feedback")
    public List<Map<String, Object>> feedback(@PathVariable String id) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        boolean loggedIn = auth != null && auth.isAuthenticated()
                && !(auth instanceof AnonymousAuthenticationToken);
        String viewerId = loggedIn ? auth.getName() : null;
        return service.feedback(id, viewerId, loggedIn && isAdmin(auth));
    }

    // ---- Logged-in users ----

    @PostMapping("/products/{id}/feedback")
    @ResponseStatus(HttpStatus.CREATED)
    public Map<String, Object> postFeedback(Authentication auth,
                                            @PathVariable String id,
                                            @Valid @RequestBody FeedbackRequest request) {
        return service.addFeedback(auth.getName(), id, request.text());
    }

    @DeleteMapping("/feedback/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteFeedback(Authentication auth, @PathVariable String id) {
        service.deleteFeedback(auth.getName(), isAdmin(auth), id);
    }

    @GetMapping("/reactions/{productId}/mine")
    public List<String> mine(Authentication auth, @PathVariable String productId) {
        return service.mine(auth.getName(), productId);
    }

    @PutMapping("/reactions/{productId}/{type}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void add(Authentication auth, @PathVariable String productId, @PathVariable ReactionType type) {
        service.add(auth.getName(), productId, type);
    }

    @DeleteMapping("/reactions/{productId}/{type}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remove(Authentication auth, @PathVariable String productId, @PathVariable ReactionType type) {
        service.remove(auth.getName(), productId, type);
    }

    // ---- Entrepreneurs only (see SecurityConfig) ----

    @PutMapping("/entrepreneur/feedback/{id}/reply")
    public Map<String, Object> reply(Authentication auth,
                                     @PathVariable String id,
                                     @Valid @RequestBody FeedbackRequest request) {
        return service.reply(auth.getName(), id, request.text());
    }

    @DeleteMapping("/entrepreneur/feedback/{id}/reply")
    public Map<String, Object> removeReply(Authentication auth, @PathVariable String id) {
        return service.removeReply(auth.getName(), id);
    }
}