package com.demandx.backend.repository;

import com.demandx.backend.model.Reaction;
import com.demandx.backend.model.ReactionType;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Collection;
import java.util.List;

public interface ReactionRepository extends MongoRepository<Reaction, String> {

    long countByProductIdAndType(String productId, ReactionType type);

    List<Reaction> findByUserIdAndProductId(String userId, String productId);

    List<Reaction> findByProductIdIn(Collection<String> productIds);

    // Everything one customer reacted to
    List<Reaction> findByUserId(String userId);

    void deleteByProductId(String productId);
}