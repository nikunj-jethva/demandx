package com.demandx.backend.repository;

import com.demandx.backend.model.Feedback;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Collection;
import java.util.List;

public interface FeedbackRepository extends MongoRepository<Feedback, String> {

    List<Feedback> findByProductIdOrderByCreatedAtDesc(String productId);

    long countByProductId(String productId);

    List<Feedback> findByProductIdInOrderByCreatedAtDesc(Collection<String> productIds);

    void deleteByProductId(String productId);
}