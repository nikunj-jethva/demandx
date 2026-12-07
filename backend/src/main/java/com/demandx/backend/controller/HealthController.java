package com.demandx.backend.controller;

import org.bson.Document;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final MongoTemplate mongoTemplate;

    public HealthController(MongoTemplate mongoTemplate) {
        this.mongoTemplate = mongoTemplate;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        String database;
        try {
            mongoTemplate.getDb().runCommand(new Document("ping", 1));
            database = "UP";
        } catch (Exception e) {
            database = "DOWN";
        }

        return Map.of(
                "status", "UP",
                "app", "DemandX backend",
                "database", database,
                "time", Instant.now().toString()
        );
    }
}