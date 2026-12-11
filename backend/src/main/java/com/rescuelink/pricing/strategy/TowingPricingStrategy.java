package com.rescuelink.pricing.strategy;

import java.math.BigDecimal;

import org.springframework.stereotype.Component;

import com.rescuelink.common.enums.ServiceType;

@Component
public class TowingPricingStrategy
        implements PricingStrategy {

    @Override
    public boolean supports(ServiceType serviceType) {

        return serviceType == ServiceType.TOWING;
    }

    @Override
    public BigDecimal baseCharge(ServiceType serviceType) {

        if (!supports(serviceType)) {

            throw new IllegalArgumentException(
                    "Unsupported towing service"
            );
        }

        return new BigDecimal("800.00");
    }
}