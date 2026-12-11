package com.rescuelink.assistance.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CancelAssistanceRequest(

        @NotBlank
        @Size(max = 255)
        String reason

) {
}