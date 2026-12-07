package com.demandx.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record FeedbackRequest(

        @NotBlank(message = "Write your feedback.")
        @Size(min = 3, max = 500, message = "Use 3 to 500 characters.")
        String text
) {
}