package com.demandx.backend.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RejectRequest(

        @NotBlank(message = "Give the founder a reason.")
        @Size(min = 5, max = 300, message = "Use 5 to 300 characters.")
        String reason
) {
}