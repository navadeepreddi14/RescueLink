package com.rescuelink.matching.dto;

import java.math.BigDecimal;

import com.rescuelink.pricing.dto.PriceEstimate;

public record NearbyMechanicResponse(

        Long mechanicId,

        String businessName,

        Integer experienceYears,

        BigDecimal distanceKm,

        Double averageRating,

        Long reviewCount,

        PriceEstimate estimate

) {
}