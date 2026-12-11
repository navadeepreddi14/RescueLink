package com.rescuelink.pricing.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

import org.springframework.stereotype.Service;

import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;
import com.rescuelink.pricing.dto.PriceEstimate;
import com.rescuelink.pricing.strategy.PricingStrategy;

@Service
public class PricingService {

    private static final BigDecimal TRAVEL_RATE =
            new BigDecimal("15.00");

    private static final double AVERAGE_SPEED_KMH = 30.0;

    private final List<PricingStrategy> strategies;

    public PricingService(List<PricingStrategy> strategies) {

        this.strategies = List.copyOf(strategies);
    }

    public PriceEstimate estimate(
            ServiceType serviceType,
            VehicleType vehicleType,
            double distanceKm) {

        if (!Double.isFinite(distanceKm)
                || distanceKm < 0) {

            throw new IllegalArgumentException(
                    "Invalid distance"
            );
        }

        PricingStrategy strategy = strategies.stream()

                .filter(item -> item.supports(serviceType))

                .findFirst()

                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Pricing strategy not found"
                        )
                );

        BigDecimal baseCharge =
                strategy.baseCharge(serviceType);

        BigDecimal vehicleSurcharge =
                calculateVehicleSurcharge(vehicleType);

        BigDecimal travelCharge =
                BigDecimal.valueOf(distanceKm)

                .multiply(TRAVEL_RATE)

                .setScale(2, RoundingMode.HALF_UP);

        BigDecimal estimatedCost = baseCharge

                .add(vehicleSurcharge)

                .add(travelCharge)

                .setScale(2, RoundingMode.HALF_UP);

        int arrivalMinutes = (int) Math.ceil(
                distanceKm / AVERAGE_SPEED_KMH * 60
        );

        return new PriceEstimate(

                baseCharge,

                vehicleSurcharge,

                travelCharge,

                estimatedCost,

                arrivalMinutes,

                "INR",

                "Demonstration estimate only. "
                + "Actual road distance, traffic, materials "
                + "and final charges may differ."
        );
    }

    private BigDecimal calculateVehicleSurcharge(
            VehicleType vehicleType) {

        return switch (vehicleType) {

            case BIKE -> new BigDecimal("0.00");

            case SCOOTER -> new BigDecimal("20.00");

            case CAR -> new BigDecimal("100.00");

            case SUV -> new BigDecimal("150.00");

            case VAN -> new BigDecimal("200.00");
        };
    }
}