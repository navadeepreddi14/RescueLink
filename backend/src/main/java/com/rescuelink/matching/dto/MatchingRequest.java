package com.rescuelink.matching.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;

import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;

public record MatchingRequest(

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

        @NotNull
        @DecimalMin("0.01")
        @DecimalMax("100.00")
        @Digits(integer = 3, fraction = 2)
        BigDecimal searchRadiusKm,

        @NotNull
        ServiceType serviceType,

        @NotNull
        VehicleType vehicleType

) {
}