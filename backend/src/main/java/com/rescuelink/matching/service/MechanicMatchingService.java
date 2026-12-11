package com.rescuelink.matching.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rescuelink.assignment.repository.ServiceAssignmentRepository;
import com.rescuelink.common.enums.*;
import com.rescuelink.common.util.DistanceCalculator;
import com.rescuelink.matching.dto.MatchingRequest;
import com.rescuelink.matching.dto.NearbyMechanicResponse;
import com.rescuelink.pricing.service.PricingService;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;
import com.rescuelink.review.repository.ReviewRepository;

@Service
@Transactional(readOnly = true)
public class MechanicMatchingService {

    private static final int LOCATION_VALID_MINUTES = 15;

    private static final List<AssignmentStatus> ACTIVE_STATUSES =
            List.of(

                    AssignmentStatus.ACCEPTED,

                    AssignmentStatus.EN_ROUTE,

                    AssignmentStatus.ARRIVED,

                    AssignmentStatus.IN_PROGRESS,

                    AssignmentStatus.AWAITING_CONFIRMATION
            );

    private final ServiceProviderProfileRepository profileRepository;

    private final ServiceAssignmentRepository assignmentRepository;

    private final ReviewRepository reviewRepository;

    private final PricingService pricingService;

    public MechanicMatchingService(
            ServiceProviderProfileRepository profileRepository,
            ServiceAssignmentRepository assignmentRepository,
            ReviewRepository reviewRepository,
            PricingService pricingService) {

        this.profileRepository = profileRepository;

        this.assignmentRepository = assignmentRepository;

        this.reviewRepository = reviewRepository;

        this.pricingService = pricingService;
    }

    public List<NearbyMechanicResponse> findNearby(
            MatchingRequest request) {

        LocalDateTime now = LocalDateTime.now();

        return profileRepository

                .findByVerificationStatusAndAvailabilityStatus(

                        VerificationStatus.APPROVED,

                        AvailabilityStatus.AVAILABLE
                )

                .stream()

                .map(profile -> buildCandidate(
                        profile, request, now
                ))

                .flatMap(Optional::stream)

                .sorted(

                        Comparator

                        .comparingDouble(Candidate::distance)

                        .thenComparing(
                                Candidate::rating,
                                Comparator.reverseOrder()
                        )

                        .thenComparing(
                                candidate ->
                                        candidate.response().mechanicId()
                        )
                )

                .map(Candidate::response)

                .toList();
    }

    public boolean isEligible(
            ServiceProviderProfile profile,
            MatchingRequest request) {

        return eligibleDistance(
                profile,
                request,
                LocalDateTime.now()
        ).isPresent();
    }

    private Optional<Double> eligibleDistance(
            ServiceProviderProfile profile,
            MatchingRequest request,
            LocalDateTime now) {

        if (profile.getUser().getRole() != Role.MECHANIC
                || profile.getUser().getAccountStatus()
                    != AccountStatus.ACTIVE) {

            return Optional.empty();
        }

        if (profile.getVerificationStatus()
                != VerificationStatus.APPROVED) {

            return Optional.empty();
        }

        if (profile.getAvailabilityStatus()
                != AvailabilityStatus.AVAILABLE) {

            return Optional.empty();
        }

        if (!profile.getSupportedServices()
                .contains(request.serviceType())) {

            return Optional.empty();
        }

        if (!profile.getSupportedVehicles()
                .contains(request.vehicleType())) {

            return Optional.empty();
        }

        if (profile.getLatitude() == null
                || profile.getLongitude() == null
                || profile.getLastLocationAt() == null) {

            return Optional.empty();
        }

        if (profile.getLastLocationAt().isBefore(
                now.minusMinutes(LOCATION_VALID_MINUTES))
                || profile.getLastLocationAt().isAfter(now)) {

            return Optional.empty();
        }

        double distance = DistanceCalculator.calculateDistance(

                request.latitude().doubleValue(),

                request.longitude().doubleValue(),

                profile.getLatitude().doubleValue(),

                profile.getLongitude().doubleValue()
        );

        if (distance > request.searchRadiusKm().doubleValue()
                || distance > profile.getServiceRadiusKm().doubleValue()) {

            return Optional.empty();
        }

        boolean activeAssignment = assignmentRepository

                .existsByMechanic_IdAndStatusIn(
                        profile.getId(),
                        ACTIVE_STATUSES
                );

        if (activeAssignment) {

            return Optional.empty();
        }

        return Optional.of(distance);
    }

    private Optional<Candidate> buildCandidate(
            ServiceProviderProfile profile,
            MatchingRequest request,
            LocalDateTime now) {

        Optional<Double> result =
                eligibleDistance(profile, request, now);

        if (result.isEmpty()) {

            return Optional.empty();
        }

        double distance = result.get();

        Double rating = reviewRepository
                .findAverageRatingByMechanicId(
                        profile.getId()
                );

        long reviewCount = reviewRepository
                .countByMechanic_Id(profile.getId());

        NearbyMechanicResponse response =
                new NearbyMechanicResponse(

                        profile.getId(),

                        profile.getBusinessName(),

                        profile.getExperienceYears(),

                        BigDecimal.valueOf(distance)
                                .setScale(
                                        2,
                                        RoundingMode.HALF_UP
                                ),

                        rating,

                        reviewCount,

                        pricingService.estimate(
                                request.serviceType(),
                                request.vehicleType(),
                                distance
                        )
                );

        return Optional.of(

                new Candidate(
                        distance,
                        rating == null ? 0.0 : rating,
                        response
                )
        );
    }

    private record Candidate(

            double distance,

            Double rating,

            NearbyMechanicResponse response

    ) {
    }
}