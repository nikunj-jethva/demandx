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
@Document(collection = "reactions")
public class Reaction {

    // The id is built from user + product + type, so the same person
    // can never save the same reaction twice. The database blocks duplicates.
    @Id
    private String id;

    private String userId;
    private String productId;
    private ReactionType type;
    private Instant createdAt;
    // Set when an admin reviews the idea
    private Instant reviewedAt;
    private String rejectionReason;

    public static String idFor(String userId, String productId, ReactionType type) {
        return userId + ":" + productId + ":" + type;
    }
}