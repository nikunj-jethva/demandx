package com.demandx.backend.controller;

import com.demandx.backend.dto.ProductRequest;
import com.demandx.backend.model.Product;
import com.demandx.backend.service.ProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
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

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // ---- Entrepreneur only (see SecurityConfig) ----

    @PostMapping("/entrepreneur/products")
    @ResponseStatus(HttpStatus.CREATED)
    public Product create(Authentication auth, @Valid @RequestBody ProductRequest request) {
        return productService.create(auth.getName(), request);
    }

    @GetMapping("/entrepreneur/products")
    public List<Product> mine(Authentication auth) {
        return productService.mine(auth.getName());
    }

    @PutMapping("/entrepreneur/products/{id}")
    public Product update(Authentication auth,
                          @PathVariable String id,
                          @Valid @RequestBody ProductRequest request) {
        return productService.update(auth.getName(), id, request);
    }

    @DeleteMapping("/entrepreneur/products/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(Authentication auth, @PathVariable String id) {
        productService.delete(auth.getName(), id);
    }

    // ---- Public: only LIVE products ----

    @GetMapping("/products")
    public List<Product> live() {
        return productService.live();
    }

    @GetMapping("/products/{id}")
    public Product one(@PathVariable String id) {
        return productService.getLive(id);
    }
}