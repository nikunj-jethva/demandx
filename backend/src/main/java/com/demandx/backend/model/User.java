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
@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String fullName;

    private String email;

    // Never the real password. Only the hashed version is saved.
    private String passwordHash;

    private Role role;

    // Optional. The city this person chose, used for location demand. Missing for older accounts.
    private String city;

    // Optional business profile (founders). These three are shown publicly on their ideas.
    private String brandName;
    private String about;
    private String businessCity;

    private Instant createdAt;
}