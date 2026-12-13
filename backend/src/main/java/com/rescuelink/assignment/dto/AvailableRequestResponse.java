package com.rescuelink.assignment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;

import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;
import com.rescuelink.common.util.DateTimeUtil;
import com.rescuelink.pricing.dto.PriceEstimate;

public record AvailableRequestResponse(

        Long requestId,

        String requestReference,

        VehicleType vehicleType,

        ServiceType serviceType,

        String description,

        BigDecimal distanceKm,

        PriceEstimate estimate,

        OffsetDateTime createdAt,

        OffsetDateTime expiresAt

) {

    public AvailableRequestResponse(

            Long requestId,
            String requestReference,
            VehicleType vehicleType,
            ServiceType serviceType,
            String description,
            BigDecimal distanceKm,
            PriceEstimate estimate,
            LocalDateTime createdAt,
            LocalDateTime expiresAt

    ) {

        this(
                requestId,
                requestReference,
                vehicleType,
                serviceType,
                description,
                distanceKm,
                estimate,
                DateTimeUtil.withOffset(createdAt),
                DateTimeUtil.withOffset(expiresAt)
        );
    }
}