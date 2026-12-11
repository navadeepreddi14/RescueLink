package com.rescuelink.assignment.service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.notification.service.RealtimeNotificationService;
import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;
import com.rescuelink.assignment.dto.AssignmentResponse;
import com.rescuelink.assignment.dto.AvailableRequestResponse;
import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;
import com.rescuelink.common.enums.*;
import com.rescuelink.common.util.DistanceCalculator;
import com.rescuelink.event.BusinessEventPublisher;
import com.rescuelink.event.model.AssistanceAssignedEvent;
import com.rescuelink.matching.dto.MatchingRequest;
import com.rescuelink.matching.service.MechanicMatchingService;
import com.rescuelink.pricing.service.PricingService;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

@Service
@Transactional(readOnly = true)
public class AssignmentService {

    private static final List<AssignmentStatus> ACTIVE_STATUSES =
            List.of(
                    AssignmentStatus.ACCEPTED,
                    AssignmentStatus.EN_ROUTE,
                    AssignmentStatus.ARRIVED,
                    AssignmentStatus.IN_PROGRESS,
                    AssignmentStatus.AWAITING_CONFIRMATION
            );

    private final AssistanceRequestRepository requestRepository;
    private final ServiceProviderProfileRepository profileRepository;
    private final ServiceAssignmentRepository assignmentRepository;
    private final MechanicMatchingService matchingService;
    private final PricingService pricingService;
    private final RealtimeNotificationService notificationService;
    private final BusinessEventPublisher businessEventPublisher;

    public AssignmentService(
            AssistanceRequestRepository requestRepository,
            ServiceProviderProfileRepository profileRepository,
            ServiceAssignmentRepository assignmentRepository,
            MechanicMatchingService matchingService,
            PricingService pricingService,
            RealtimeNotificationService notificationService,
            BusinessEventPublisher businessEventPublisher) {

        this.requestRepository = requestRepository;
        this.profileRepository = profileRepository;
        this.assignmentRepository = assignmentRepository;
        this.matchingService = matchingService;
        this.pricingService = pricingService;
        this.notificationService = notificationService;
        this.businessEventPublisher = businessEventPublisher;
    }

    // GET AVAILABLE REQUESTS

    public List<AvailableRequestResponse> getAvailableRequests(
            Long mechanicUserId) {

        var mechanic = profileRepository
                .findByUser_Id(mechanicUserId)
                .orElse(null);

        if (mechanic == null) {

            return List.of();
        }

        return requestRepository
                .findByStatusAndExpiresAtAfterOrderByCreatedAtDesc(
                        RequestStatus.SEARCHING,
                        LocalDateTime.now()
                )
                .stream()
                .filter(request ->
                        matchingService.isEligible(
                                mechanic,
                                toMatchingRequest(request)
                        )
                )
                .map(request -> {

                    double distance =
                            calculateDistance(request, mechanic);

                    return new AvailableRequestResponse(
                            request.getId(),
                            request.getRequestReference(),
                            request.getVehicleType(),
                            request.getServiceType(),
                            request.getDescription(),
                            roundDistance(distance),
                            pricingService.estimate(
                                    request.getServiceType(),
                                    request.getVehicleType(),
                                    distance
                            ),
                            request.getCreatedAt(),
                            request.getExpiresAt()
                    );
                })
                .toList();
    }

    // ACCEPT ASSISTANCE REQUEST

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public AssignmentResponse acceptRequest(
            Long mechanicUserId,
            Long requestId) {

        // Lock request first.

        AssistanceRequest request =
                requestRepository.findByIdForUpdate(requestId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assistance request not found"
                        )
                );

        if (request.getStatus() != RequestStatus.SEARCHING) {

            throw conflict("Request is no longer available");
        }

        if (!request.getExpiresAt().isAfter(
                LocalDateTime.now())) {

            throw conflict("Request has expired");
        }

        // Lock mechanic second.

        ServiceProviderProfile mechanic =
                profileRepository
                .findByUserIdForUpdate(mechanicUserId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mechanic profile not found"
                        )
                );

        if (!matchingService.isEligible(
                mechanic,
                toMatchingRequest(request))) {

            throw conflict(
                    "Mechanic is no longer eligible for this request"
            );
        }

        if (assignmentRepository.existsByRequest_Id(requestId)) {

            throw conflict(
                    "Request has already been assigned"
            );
        }

        // Recheck expiration after acquiring locks.

        if (!request.getExpiresAt().isAfter(
                LocalDateTime.now())) {

            throw conflict("Request has expired");
        }

        double distance =
                calculateDistance(request, mechanic);

        var estimate = pricingService.estimate(
                request.getServiceType(),
                request.getVehicleType(),
                distance
        );

        ServiceAssignment assignment =
                new ServiceAssignment();

        assignment.setRequest(request);
        assignment.setMechanic(mechanic);
        assignment.setStatus(AssignmentStatus.ACCEPTED);
        assignment.setDistanceKm(roundDistance(distance));

        assignment.setEstimatedArrivalMinutes(
                estimate.estimatedArrivalMinutes()
        );

        assignment.setEstimatedCost(
                estimate.estimatedCost()
        );

        request.setStatus(RequestStatus.ASSIGNED);
        request.setEstimatedCost(estimate.estimatedCost());

        mechanic.setAvailabilityStatus(
                AvailabilityStatus.BUSY
        );

        requestRepository.save(request);
        profileRepository.save(mechanic);

        ServiceAssignment saved =
                assignmentRepository.saveAndFlush(assignment);

        // Existing WebSocket notifications.

        notificationService.notifyUser(
                request.getCustomer().getId(),
                "/queue/assignment-updates",
                "ASSISTANCE_ASSIGNED",
                saved.getId(),
                "A mechanic has accepted your assistance request."
        );

        notificationService.notifyUser(
                mechanic.getUser().getId(),
                "/queue/assignment-updates",
                "ASSISTANCE_ASSIGNED",
                saved.getId(),
                "Your assignment has been confirmed."
        );

        // New business event.

        businessEventPublisher.publish(
                new AssistanceAssignedEvent(
                        request.getId(),
                        saved.getId(),
                        request.getCustomer().getId(),
                        mechanic.getId(),
                        mechanic.getUser().getId(),
                        Instant.now()
                )
        );

        return AssignmentResponse.from(saved);
    }

    // GET ASSIGNMENT BY ID

    public AssignmentResponse getAssignment(
            Long userId,
            Long assignmentId) {

        ServiceAssignment assignment =
                assignmentRepository.findById(assignmentId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assignment not found"
                        )
                );

        validateOwnership(assignment, userId);

        return AssignmentResponse.from(assignment);
    }

    // GET ACTIVE ASSIGNMENT

    public AssignmentResponse getActiveAssignment(
            Long userId,
            Role role) {

        if (role == Role.CUSTOMER) {

            return assignmentRepository
                    .findFirstByRequest_Customer_IdAndStatusInOrderByAcceptedAtDesc(
                            userId,
                            ACTIVE_STATUSES
                    )
                    .map(AssignmentResponse::from)
                    .orElse(null);
        }

        if (role == Role.MECHANIC) {

            return assignmentRepository
                    .findFirstByMechanic_User_IdAndStatusInOrderByAcceptedAtDesc(
                            userId,
                            ACTIVE_STATUSES
                    )
                    .map(AssignmentResponse::from)
                    .orElse(null);
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
        );
    }

    // GET ASSIGNMENT HISTORY

    public Page<AssignmentResponse> getMyAssignments(
            Long userId,
            Role role,
            int page,
            int size) {

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination parameters"
            );
        }

        var pageable = PageRequest.of(page, size);

        if (role == Role.CUSTOMER) {

            return assignmentRepository
                    .findByRequest_Customer_IdOrderByAcceptedAtDesc(
                            userId,
                            pageable
                    )
                    .map(AssignmentResponse::from);
        }

        if (role == Role.MECHANIC) {

            var mechanic = profileRepository
                    .findByUser_Id(userId)
                    .orElse(null);

            if (mechanic == null) {

                return Page.empty(pageable);
            }

            return assignmentRepository
                    .findByMechanic_IdOrderByAcceptedAtDesc(
                            mechanic.getId(),
                            pageable
                    )
                    .map(AssignmentResponse::from);
        }

        throw new ResponseStatusException(
                HttpStatus.FORBIDDEN
        );
    }

    // VALIDATE ASSIGNMENT OWNERSHIP

    private void validateOwnership(
            ServiceAssignment assignment,
            Long userId) {

        boolean customer =
                assignment.getRequest()
                        .getCustomer()
                        .getId()
                        .equals(userId);

        boolean mechanic =
                assignment.getMechanic()
                        .getUser()
                        .getId()
                        .equals(userId);

        if (!customer && !mechanic) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Assignment not found"
            );
        }
    }

    // CONVERT TO MATCHING REQUEST

    private MatchingRequest toMatchingRequest(
            AssistanceRequest request) {

        return new MatchingRequest(
                request.getLatitude(),
                request.getLongitude(),
                request.getSearchRadiusKm(),
                request.getServiceType(),
                request.getVehicleType()
        );
    }

    // CALCULATE HAVERSINE DISTANCE

    private double calculateDistance(
            AssistanceRequest request,
            ServiceProviderProfile mechanic) {

        return DistanceCalculator.calculateDistance(
                request.getLatitude().doubleValue(),
                request.getLongitude().doubleValue(),
                mechanic.getLatitude().doubleValue(),
                mechanic.getLongitude().doubleValue()
        );
    }

    private BigDecimal roundDistance(double distance) {

        return BigDecimal.valueOf(distance)
                .setScale(2, RoundingMode.HALF_UP);
    }

    private ResponseStatusException conflict(String message) {

        return new ResponseStatusException(
                HttpStatus.CONFLICT,
                message
        );
    }
}