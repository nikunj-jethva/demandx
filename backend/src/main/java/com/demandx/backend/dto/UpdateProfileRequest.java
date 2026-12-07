package com.demandx.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(

        @NotBlank(message = "Enter your name.")
        @Size(min = 2, max = 60, message = "Use between 2 and 60 characters.")
        String fullName
) {
}