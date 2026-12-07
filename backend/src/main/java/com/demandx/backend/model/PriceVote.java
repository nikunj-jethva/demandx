package com.demandx.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "price_votes")
public class PriceVote {

    // productId + "_" + userId, so one person can only ever have one vote per product
    @Id
    private String id;

    private String productId;
    private String userId;

    // The price this person said they would pay
    private double price;

    private Instant createdAt;
}