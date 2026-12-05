package com.demandx.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ChangePasswordRequest(

        @NotBlank(message = "Enter your current password.")
        String currentPassword,

        @NotBlank(message = "Enter a new password.")
        @Size(min = 8, max = 72, message = "Use between 8 and 72 characters.")
        String newPassword
) {
}