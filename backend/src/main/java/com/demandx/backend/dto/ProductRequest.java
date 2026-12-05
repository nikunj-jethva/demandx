package com.demandx.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.util.List;

public record ProductRequest(

        @NotBlank(message = "Enter a product name.")
        @Size(min = 3, message = "Use at least 3 characters.")
        String name,

        @Pattern(regexp = "Food and Beverage|Fashion and Clothing|Beauty and Cosmetics",
                message = "Choose a valid category.")
        String category,

        @NotBlank(message = "Describe your product.")
        @Size(min = 30, message = "Use at least 30 characters.")
        String description,

        List<String> imageUrls,

        @NotEmpty(message = "Add at least one key feature.")
        List<String> features,

        @Positive(message = "Enter a price greater than 0.")
        double price,

        // Optional: 2 or 3 prices to test. Checked in ProductService.
        List<Double> priceOptions,

        @NotBlank(message = "Choose an expected launch date.")
        String launchDate,

        @Positive(message = "Enter your cost per unit.")
        double costPerUnit,

        @Positive(message = "Enter the minimum order quantity.")
        int moq,

        String shelfLife,
        String fssaiStatus,

        @NotBlank(message = "Describe who this product is for.")
        String audience,

        @NotBlank(message = "Enter at least one target city.")
        String locations,

        @NotBlank(message = "Explain the problem it solves.")
        @Size(min = 20, message = "Use at least 20 characters.")
        String problem,

        @Positive(message = "Choose a campaign duration.")
        int durationDays,

        @Min(value = 10, message = "Set a reservation target of at least 10.")
        int reservationTarget,

        boolean allowFeedback,
        boolean askWouldBuy
) {
}