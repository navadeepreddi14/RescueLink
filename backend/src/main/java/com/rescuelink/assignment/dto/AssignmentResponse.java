package com.rescuelink.assignment.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.common.enums.AssignmentStatus;
import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;

public record AssignmentResponse(

        Long id,
        Long requestId,
        String requestReference,
        Long customerId,
        String customerName,
        Long mechanicId,
        String mechanicName,
        String businessName,
        VehicleType vehicleType,
        ServiceType serviceType,
        String description,
        BigDecimal latitude,
        BigDecimal longitude,
        BigDecimal distanceKm,
        Integer estimatedArrivalMinutes,
        BigDecimal estimatedCost,
        BigDecimal finalCost,
        AssignmentStatus status,
        LocalDateTime acceptedAt

) {

    public static AssignmentResponse from(
            ServiceAssignment assignment) {

        var request = assignment.getRequest();
        var mechanic = assignment.getMechanic();

        return new AssignmentResponse(

                assignment.getId(),

                request.getId(),

                request.getRequestReference(),

                request.getCustomer().getId(),

                request.getCustomer().getFullName(),

                mechanic.getId(),

                mechanic.getUser().getFullName(),

                mechanic.getBusinessName(),

                request.getVehicleType(),

                request.getServiceType(),

                request.getDescription(),

                request.getLatitude(),

                request.getLongitude(),

                assignment.getDistanceKm(),

                assignment.getEstimatedArrivalMinutes(),

                assignment.getEstimatedCost(),

                assignment.getFinalCost(),

                assignment.getStatus(),

                assignment.getAcceptedAt()
        );
    }
}