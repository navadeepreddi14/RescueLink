package com.rescuelink.tracking.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.rescuelink.tracking.entity.LocationUpdate;

public record LocationUpdateResponse(

        Long id,

        Long assignmentId,

        Long mechanicId,

        BigDecimal latitude,

        BigDecimal longitude,

        BigDecimal accuracyMeters,

        LocalDateTime recordedAt

) {

    public static LocationUpdateResponse from(
            LocationUpdate location) {

        return new LocationUpdateResponse(

                location.getId(),

                location.getAssignment().getId(),

                location.getMechanic().getId(),

                location.getLatitude(),

                location.getLongitude(),

                location.getAccuracyMeters(),

                location.getRecordedAt()
        );
    }
}