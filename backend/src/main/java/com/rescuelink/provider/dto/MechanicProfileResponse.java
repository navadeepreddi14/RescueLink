package com.rescuelink.provider.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

import com.rescuelink.common.enums.*;
import com.rescuelink.provider.entity.ServiceProviderProfile;

public record MechanicProfileResponse(

    Long id,
    Long userId,
    String fullName,
    String businessName,
    Integer experienceYears,
    List<ServiceType> supportedServices,
    List<VehicleType> supportedVehicles,
    VerificationStatus verificationStatus,
    AvailabilityStatus availabilityStatus,
    BigDecimal latitude,
    BigDecimal longitude,
    BigDecimal serviceRadiusKm,
    LocalDateTime lastLocationAt,
    LocalDateTime createdAt,
    LocalDateTime updatedAt

) {

    public static MechanicProfileResponse from(
            ServiceProviderProfile profile) {

        return new MechanicProfileResponse(
            profile.getId(),
            profile.getUser().getId(),
            profile.getUser().getFullName(),
            profile.getBusinessName(),
            profile.getExperienceYears(),
            List.copyOf(profile.getSupportedServices()),
            List.copyOf(profile.getSupportedVehicles()),
            profile.getVerificationStatus(),
            profile.getAvailabilityStatus(),
            profile.getLatitude(),
            profile.getLongitude(),
            profile.getServiceRadiusKm(),
            profile.getLastLocationAt(),
            profile.getCreatedAt(),
            profile.getUpdatedAt()
        );
    }
}