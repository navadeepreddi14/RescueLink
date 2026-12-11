package com.rescuelink.assignment.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.*;

public record CompleteWorkRequest(

        @NotNull
        @DecimalMin("0.00")
        @Digits(integer = 8, fraction = 2)
        BigDecimal finalCost,

        @NotBlank
        @Size(max = 2000)
        String serviceNotes

) {
}