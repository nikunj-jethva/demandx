package com.demandx.backend.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record RegisterRequest(

        @NotBlank(message = "Enter your full name.")
        String fullName,

        @NotBlank(message = "Enter your email address.")
        @Email(message = "Enter a valid email address.")
        String email,

        @NotBlank(message = "Create a password.")
        @Size(min = 8, message = "Use at least 8 characters.")
        String password,

        // Only these two can sign up. ADMIN accounts are never created from the website.
        @Pattern(regexp = "CUSTOMER|ENTREPRENEUR", message = "Choose Customer or Entrepreneur.")
        String accountType
) {
}