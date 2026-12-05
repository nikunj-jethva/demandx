package com.demandx.backend.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.Transient;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.List;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "products")
public class Product {

    @Id
    private String id;

    // The user (entrepreneur) who owns this product
    @Indexed
    private String ownerId;
    private String ownerName;

    private String name;
    private String category;
    private String description;
    private List<String> imageUrls;
    private List<String> features;

    private double price;

    // Optional: 2 or 3 prices the founder wants customers to vote on. Empty or missing means no price test.
    private List<Double> priceOptions;

    private String launchDate;
    private double costPerUnit;
    private int moq;

    // Food only
    private String shelfLife;
    private String fssaiStatus;

    private String audience;
    private String locations;
    private String problem;

    private int durationDays;
    private int reservationTarget;
    private boolean allowFeedback;
    private boolean askWouldBuy;

    private ProductStatus status;
    private Instant createdAt;

    // Set when an admin reviews the idea
    private Instant reviewedAt;
    private String rejectionReason;

    // ---- NOT stored in the database ----
    // Filled in live each time a product is sent to the browser.
    @Transient
    private long reservedCount;
    @Transient
    private long interestedCount;
    @Transient
    private long wouldBuyCount;
    @Transient
    private int demandScore;
    @Transient
    private boolean earlySignal;

    // The founder's public business profile (copied from their account when sent out)
    @Transient
    private String brandName;
    @Transient
    private String brandAbout;
    @Transient
    private String brandCity;
}