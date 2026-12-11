package com.rescuelink.assistance.dto;

import java.math.BigDecimal;

import jakarta.validation.constraints.*;

import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;

public record CreateAssistanceRequest(

        @NotNull
        VehicleType vehicleType,

        @Size(max = 20)
        String vehicleNumber,

        @NotNull
        ServiceType serviceType,

        @NotBlank
        @Size(max = 2000)
        String description,

        @NotNull
        @DecimalMin("-90")
        @DecimalMax("90")
        @Digits(integer = 3, fraction = 7)
        BigDecimal latitude,

        @NotNull
        @DecimalMin("-180")
        @DecimalMax("180")
        @Digits(integer = 3, fraction = 7)
        BigDecimal longitude,

        @Size(max = 255)
        String address,

        @NotNull
        @DecimalMin("0.01")
        @DecimalMax("100.00")
        @Digits(integer = 3, fraction = 2)
        BigDecimal searchRadiusKm

) {
}