package com.rescuelink.assistance.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;
import com.rescuelink.assignment.service.AssignedCancellationService;

import com.rescuelink.notification.service.AssistanceBroadcastService;

import com.rescuelink.assistance.dto.*;
import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;

import com.rescuelink.common.enums.*;

import com.rescuelink.matching.dto.MatchingRequest;
import com.rescuelink.matching.dto.NearbyMechanicResponse;
import com.rescuelink.matching.service.MechanicMatchingService;

import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

@Service
@Transactional
public class AssistanceRequestService {

    private static final List<RequestStatus> ACTIVE_STATUSES =
            List.of(
                    RequestStatus.SEARCHING,
                    RequestStatus.ASSIGNED
            );

    private final AssistanceRequestRepository requestRepository;
private final AssignedCancellationService assignedCancellationService;

    private final UserRepository userRepository;

    private final MechanicMatchingService matchingService;

    private final AssistanceBroadcastService broadcastService;


    // CONSTRUCTOR INJECTION

   public AssistanceRequestService(

        AssistanceRequestRepository requestRepository,

        UserRepository userRepository,

        MechanicMatchingService matchingService,

        AssistanceBroadcastService broadcastService,

        AssignedCancellationService assignedCancellationService) {

    this.requestRepository = requestRepository;

    this.userRepository = userRepository;

    this.matchingService = matchingService;

    this.broadcastService = broadcastService;

    this.assignedCancellationService = assignedCancellationService;
}


    // CREATE ASSISTANCE REQUEST

    public AssistanceResponse createRequest(

            Long customerId,

            CreateAssistanceRequest dto) {

        // STEP 1: Lock customer record.

        User customer = userRepository

                .findByIdForUpdate(customerId)

                .orElseThrow(() ->

                        new ResponseStatusException(

                                HttpStatus.NOT_FOUND,

                                "Customer not found"
                        )
                );


        // STEP 2: Validate customer account.

        if (customer.getRole() != Role.CUSTOMER

                || customer.getAccountStatus()
                    != AccountStatus.ACTIVE) {

            throw new ResponseStatusException(

                    HttpStatus.FORBIDDEN,

                    "Customer account is not eligible"
            );
        }


        // STEP 3: Get current timestamp.

        LocalDateTime now = LocalDateTime.now();


        // STEP 4: Lock existing active requests.

        List<AssistanceRequest> activeRequests =

                requestRepository.findActiveForUpdate(

                        customerId,

                        ACTIVE_STATUSES
                );


        // STEP 5: Prevent multiple active requests.

        for (AssistanceRequest active : activeRequests) {

            if (active.getStatus() == RequestStatus.SEARCHING

                    && !active.getExpiresAt().isAfter(now)) {

                active.setStatus(
                        RequestStatus.EXPIRED
                );

            } else {

                throw new ResponseStatusException(

                        HttpStatus.CONFLICT,

                        "You already have an active assistance request"
                );
            }
        }


        // STEP 6: Prepare matching request.

        MatchingRequest matchingRequest =

                new MatchingRequest(

                        dto.latitude(),

                        dto.longitude(),

                        dto.searchRadiusKm(),

                        dto.serviceType(),

                        dto.vehicleType()
                );


        // STEP 7: Find eligible nearby mechanics.

        List<NearbyMechanicResponse> mechanics =

                matchingService.findNearby(matchingRequest);


        // STEP 8: Validate mechanic availability.

        if (mechanics.isEmpty()) {

            throw new ResponseStatusException(

                    HttpStatus.CONFLICT,

                    "No eligible mechanics are currently available"
            );
        }


        // STEP 9: Create assistance request entity.

        AssistanceRequest request =

                new AssistanceRequest();


        // STEP 10: Generate unique request reference.

        request.setRequestReference(

                "RL-" + UUID.randomUUID()
        );


        // STEP 11: Set customer and vehicle information.

        request.setCustomer(customer);

        request.setVehicleType(
                dto.vehicleType()
        );

        request.setVehicleNumber(
                dto.vehicleNumber()
        );

        request.setServiceType(
                dto.serviceType()
        );

        request.setDescription(
                dto.description().trim()
        );


        // STEP 12: Set assistance location.

        request.setLatitude(
                dto.latitude()
        );

        request.setLongitude(
                dto.longitude()
        );

        request.setAddress(
                dto.address()
        );

        request.setSearchRadiusKm(
                dto.searchRadiusKm()
        );


        // STEP 13: Set estimated service cost.

        request.setEstimatedCost(

                mechanics.get(0)

                        .estimate()

                        .estimatedCost()
        );


        // STEP 14: Set initial request status.

        request.setStatus(
                RequestStatus.SEARCHING
        );


        // STEP 15: Set request expiration time.

        request.setExpiresAt(

                LocalDateTime.now().plusMinutes(10)
        );


        // STEP 16: Save assistance request in MySQL.

        AssistanceRequest saved =

                requestRepository.saveAndFlush(request);


        // STEP 17: Publish real-time notification events.
        // Actual WebSocket delivery happens AFTER_COMMIT.

        broadcastService.broadcastRequest(

                saved.getId(),

                mechanics
        );


        // STEP 18: Return assistance response.

        return AssistanceResponse.from(saved);
    }


    // GET ASSISTANCE REQUEST BY ID

    @Transactional(readOnly = true)
    public AssistanceResponse getRequest(

            Long customerId,

            Long requestId) {

        AssistanceRequest request = requestRepository

                .findById(requestId)

                .orElseThrow(() ->

                        new ResponseStatusException(

                                HttpStatus.NOT_FOUND,

                                "Request not found"
                        )
                );


        // Validate request ownership.

        validateOwnership(

                request,

                customerId
        );

        return AssistanceResponse.from(request);
    }


    // GET CUSTOMER REQUEST HISTORY

    @Transactional(readOnly = true)
    public Page<AssistanceResponse> getMyRequests(

            Long customerId,

            int page,

            int size) {

        // Validate pagination parameters.

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(

                    HttpStatus.BAD_REQUEST,

                    "Invalid pagination parameters"
            );
        }

        return requestRepository

                .findByCustomer_IdOrderByCreatedAtDesc(

                        customerId,

                        PageRequest.of(page, size)
                )

                .map(AssistanceResponse::from);
    }


    // GET ACTIVE ASSISTANCE REQUEST

    public AssistanceResponse getActiveRequest(

            Long customerId) {

        List<AssistanceRequest> requests =

                requestRepository.findActiveForUpdate(

                        customerId,

                        ACTIVE_STATUSES
                );

        LocalDateTime now = LocalDateTime.now();

        AssistanceResponse result = null;

        for (AssistanceRequest request : requests) {

            // Expire searching requests when necessary.

            if (request.getStatus() == RequestStatus.SEARCHING

                    && !request.getExpiresAt().isAfter(now)) {

                request.setStatus(
                        RequestStatus.EXPIRED
                );

            } else {

                result = AssistanceResponse.from(request);
            }
        }

        return result;
    }


  @Transactional(
    isolation = org.springframework.transaction.annotation.Isolation.READ_COMMITTED
)
public AssistanceResponse cancelRequest(
        Long customerId,
        Long requestId,
        CancelAssistanceRequest dto) {
        String reason = dto.reason();

    AssistanceRequest request = requestRepository
            .findByIdForUpdate(requestId)
            .orElseThrow(() ->
                    new ResponseStatusException(
                            HttpStatus.NOT_FOUND,
                            "Assistance request not found"
                    )
            );

    if (!request.getCustomer().getId().equals(customerId)) {

        throw new ResponseStatusException(
                HttpStatus.NOT_FOUND,
                "Assistance request not found"
        );
    }

    if (reason == null
            || reason.isBlank()
            || reason.length() > 255) {

        throw new ResponseStatusException(
                HttpStatus.BAD_REQUEST,
                "Valid cancellation reason is required"
        );
    }

    // CASE 1: ASSIGNED REQUEST

    if (request.getStatus() == RequestStatus.ASSIGNED) {

        assignedCancellationService.cancelAssignedRequest(
                request,
                customerId,
                reason
        );

        return AssistanceResponse.from(
                requestRepository.saveAndFlush(request)
        );
    }

    // CASE 2: SEARCHING REQUEST

    if (request.getStatus() != RequestStatus.SEARCHING) {

        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Request cannot be cancelled"
        );
    }

    if (!request.getExpiresAt().isAfter(LocalDateTime.now())) {

        throw new ResponseStatusException(
                HttpStatus.CONFLICT,
                "Assistance request has expired"
        );
    }

    request.setStatus(RequestStatus.CANCELLED);

    request.setCancellationReason(reason.trim());

    return AssistanceResponse.from(
            requestRepository.saveAndFlush(request)
    );
}
        // VALIDATE REQUEST OWNERSHIP

    private void validateOwnership(

            AssistanceRequest request,

            Long customerId) {

        if (!request.getCustomer()

                .getId()

                .equals(customerId)) {

            throw new ResponseStatusException(

                    HttpStatus.NOT_FOUND,

                    "Request not found"
            );
        }
    }
}