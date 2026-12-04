package com.demandx.backend.service;

import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import com.demandx.backend.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.Instant;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final ProductRepository products;

    public List<Product> byStatus(ProductStatus status) {
        return products.findByStatusOrderByCreatedAtDesc(status);
    }

    // Approving puts the campaign live straight away
    public Product approve(String id) {
        Product p = pending(id);
        p.setStatus(ProductStatus.LIVE);
        p.setRejectionReason(null);
        p.setReviewedAt(Instant.now());
        return products.save(p);
    }

    public Product reject(String id, String reason) {
        Product p = pending(id);
        p.setStatus(ProductStatus.REJECTED);
        p.setRejectionReason(reason.trim());
        p.setReviewedAt(Instant.now());
        return products.save(p);
    }

    // Only ideas that are waiting for review can be approved or rejected
    private Product pending(String id) {
        Product p = products.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Product not found."));
        if (p.getStatus() != ProductStatus.PENDING_APPROVAL) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "This idea has already been reviewed.");
        }
        return p;
    }
}