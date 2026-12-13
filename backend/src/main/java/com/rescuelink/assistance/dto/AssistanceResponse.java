package com.rescuelink.assistance.dto;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.common.enums.*;
import com.rescuelink.common.util.DateTimeUtil;

public record AssistanceResponse(

        Long id,
        String requestReference,
        Long customerId,
        VehicleType vehicleType,
        String vehicleNumber,
        ServiceType serviceType,
        String description,
        BigDecimal latitude,
        BigDecimal longitude,
        String address,
        BigDecimal searchRadiusKm,
        BigDecimal estimatedCost,
        RequestStatus status,
        String cancellationReason,
        OffsetDateTime expiresAt,
        OffsetDateTime createdAt,
        OffsetDateTime updatedAt

) {

    public static AssistanceResponse from(
            AssistanceRequest request) {

        return new AssistanceResponse(

                request.getId(),
                request.getRequestReference(),
                request.getCustomer().getId(),
                request.getVehicleType(),
                request.getVehicleNumber(),
                request.getServiceType(),
                request.getDescription(),
                request.getLatitude(),
                request.getLongitude(),
                request.getAddress(),
                request.getSearchRadiusKm(),
                request.getEstimatedCost(),
                request.getStatus(),
                request.getCancellationReason(),

                DateTimeUtil.withOffset(
                        request.getExpiresAt()),

                DateTimeUtil.withOffset(
                        request.getCreatedAt()),

                DateTimeUtil.withOffset(
                        request.getUpdatedAt())
        );
    }
}