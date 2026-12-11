package com.rescuelink.tracking.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.*;

public record LocationUpdateRequest(

        @NotNull
        @Positive
        Long assignmentId,

        @NotNull
        @DecimalMin("-90.0")
        @DecimalMax("90.0")
        @Digits(integer = 3, fraction = 7)
        BigDecimal latitude,

        @NotNull
        @DecimalMin("-180.0")
        @DecimalMax("180.0")
        @Digits(integer = 3, fraction = 7)
        BigDecimal longitude,

        @DecimalMin("0.0")
        @Digits(integer = 6, fraction = 2)
        BigDecimal accuracyMeters

) {
}