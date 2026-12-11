package com.rescuelink.pricing.dto;

import java.math.BigDecimal;

public record PriceEstimate(

        BigDecimal baseCharge,

        BigDecimal vehicleSurcharge,

        BigDecimal travelCharge,

        BigDecimal estimatedCost,

        int estimatedArrivalMinutes,

        String currency,

        String disclaimer

) {
}