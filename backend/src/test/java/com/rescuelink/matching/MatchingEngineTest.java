package com.rescuelink.matching;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.*;

import com.rescuelink.common.enums.ServiceType;
import com.rescuelink.common.enums.VehicleType;
import com.rescuelink.common.util.DistanceCalculator;
import com.rescuelink.pricing.dto.PriceEstimate;
import com.rescuelink.pricing.service.PricingService;
import com.rescuelink.pricing.strategy.StandardRepairPricingStrategy;
import com.rescuelink.pricing.strategy.TowingPricingStrategy;

class MatchingEngineTest {

    private final PricingService pricingService =
            new PricingService(
                    List.of(
                            new StandardRepairPricingStrategy(),
                            new TowingPricingStrategy()
                    )
            );

    @Test
    void sameLocationReturnsZero() {

        double distance =
                DistanceCalculator.calculateDistance(
                        17.385, 78.486,
                        17.385, 78.486
                );

        assertEquals(0.0, distance, 0.0001);
    }

    @Test
    void oneDegreeAtEquator() {

        double distance =
                DistanceCalculator.calculateDistance(
                        0, 0,
                        0, 1
                );

        assertEquals(111.195, distance, 0.01);
    }

    @Test
    void distanceIsSymmetric() {

        double first =
                DistanceCalculator.calculateDistance(
                        17.385, 78.486,
                        17.450, 78.500
                );

        double second =
                DistanceCalculator.calculateDistance(
                        17.450, 78.500,
                        17.385, 78.486
                );

        assertEquals(first, second, 0.0001);
    }

    @Test
    void invalidLatitudeRejected() {

        assertThrows(
                IllegalArgumentException.class,
                () -> DistanceCalculator.calculateDistance(
                        100, 78,
                        17, 78
                )
        );
    }

    @Test
    void calculatesBikePuncturePrice() {

        PriceEstimate result =
                pricingService.estimate(
                        ServiceType.TYRE_PUNCTURE,
                        VehicleType.BIKE,
                        5
                );

        assertEquals(
                new BigDecimal("225.00"),
                result.estimatedCost()
        );

        assertEquals(
                10,
                result.estimatedArrivalMinutes()
        );
    }

    @Test
    void calculatesCarTowingPrice() {

        PriceEstimate result =
                pricingService.estimate(
                        ServiceType.TOWING,
                        VehicleType.CAR,
                        10
                );

        assertEquals(
                new BigDecimal("1050.00"),
                result.estimatedCost()
        );
    }

    @Test
    void rejectsNegativeDistance() {

        assertThrows(
                IllegalArgumentException.class,
                () -> pricingService.estimate(
                        ServiceType.TOWING,
                        VehicleType.CAR,
                        -1
                )
        );
    }
}