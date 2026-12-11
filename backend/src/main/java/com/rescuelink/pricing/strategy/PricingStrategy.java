package com.rescuelink.pricing.strategy;

import java.math.BigDecimal;
import com.rescuelink.common.enums.ServiceType;

public interface PricingStrategy {

    boolean supports(ServiceType serviceType);

    BigDecimal baseCharge(ServiceType serviceType);
}