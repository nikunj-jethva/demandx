package com.demandx.backend.repository;

import com.demandx.backend.model.Product;
import com.demandx.backend.model.ProductStatus;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ProductRepository extends MongoRepository<Product, String> {

    // An entrepreneur's own products, newest first
    List<Product> findByOwnerIdOrderByCreatedAtDesc(String ownerId);

    // Public products, for the Explore page
    List<Product> findByStatusOrderByCreatedAtDesc(ProductStatus status);
}