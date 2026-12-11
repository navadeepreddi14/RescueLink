package com.rescuelink.pricing.strategy;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.rescuelink.common.enums.ServiceType;

@Component
public class StandardRepairPricingStrategy
        implements PricingStrategy {

    @Override
    public boolean supports(ServiceType serviceType) {

        return serviceType != ServiceType.TOWING;
    }

    @Override
    public BigDecimal baseCharge(ServiceType serviceType) {

        return switch (serviceType) {

            case TYRE_PUNCTURE ->
                    new BigDecimal("150.00");

            case BATTERY_JUMPSTART ->
                    new BigDecimal("300.00");

            case FUEL_ASSISTANCE ->
                    new BigDecimal("200.00");

            case ENGINE_BREAKDOWN ->
                    new BigDecimal("500.00");

            case MINOR_REPAIR ->
                    new BigDecimal("250.00");

            default -> throw new IllegalArgumentException(
                    "Unsupported service type"
            );
        };
    }
}