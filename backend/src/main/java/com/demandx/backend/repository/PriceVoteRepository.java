package com.demandx.backend.repository;

import com.demandx.backend.model.PriceVote;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Collection;
import java.util.List;

public interface PriceVoteRepository extends MongoRepository<PriceVote, String> {

    List<PriceVote> findByProductIdIn(Collection<String> productIds);

    void deleteByProductId(String productId);
}