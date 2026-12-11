package com.rescuelink.provider.dto;

import com.rescuelink.common.enums.AvailabilityStatus;
import jakarta.validation.constraints.NotNull;

public record AvailabilityRequest(

    @NotNull
    AvailabilityStatus availabilityStatus

) {}