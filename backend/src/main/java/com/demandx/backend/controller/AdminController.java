package com.demandx.backend.controller;

import com.demandx.backend.dto.RejectRequest;
import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.service.AdminService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService service;

    @GetMapping("/products")
    public List<Product> list(@RequestParam(defaultValue = "PENDING_APPROVAL") ProductStatus status) {
        return service.byStatus(status);
    }

    @PostMapping("/products/{id}/approve")
    public Product approve(@PathVariable String id) {
        return service.approve(id);
    }

    @PostMapping("/products/{id}/reject")
    public Product reject(@PathVariable String id, @Valid @RequestBody RejectRequest request) {
        return service.reject(id, request.reason());
    }
}