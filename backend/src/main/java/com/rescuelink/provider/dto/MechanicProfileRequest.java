package com.rescuelink.provider.dto;

import java.math.BigDecimal;
import java.util.List;

import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;

import jakarta.validation.constraints.*;

public record MechanicProfileRequest(

    @NotBlank
    @Size(min = 2, max = 150)
    String businessName,

    @NotNull
    @Min(0)
    @Max(70)
    Integer experienceYears,

    @NotEmpty
    @Size(max = 6)
    List<@NotNull ServiceType> supportedServices,

    @NotEmpty
    @Size(max = 5)
    List<@NotNull VehicleType> supportedVehicles,

    @NotNull
    @DecimalMin("0.01")
    @DecimalMax("9999.99")
    @Digits(integer = 4, fraction = 2)
    BigDecimal serviceRadiusKm

) {}