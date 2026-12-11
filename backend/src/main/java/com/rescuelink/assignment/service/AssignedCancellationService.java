package com.rescuelink.assignment.service;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.EnumSet;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;
import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;
import com.rescuelink.common.enums.*;
import com.rescuelink.event.BusinessEventPublisher;
import com.rescuelink.event.model.AssistanceCancelledEvent;
import com.rescuelink.notification.service.RealtimeNotificationService;

@Service
public class AssignedCancellationService {

    private static final Set<AssignmentStatus> CANCELLABLE =
            EnumSet.of(
                    AssignmentStatus.ACCEPTED,
                    AssignmentStatus.EN_ROUTE,
                    AssignmentStatus.ARRIVED
            );

    private final ServiceAssignmentRepository assignmentRepository;
    private final ServiceProviderProfileRepository profileRepository;
    private final RealtimeNotificationService notificationService;
    private final BusinessEventPublisher businessEventPublisher;

    public AssignedCancellationService(
            ServiceAssignmentRepository assignmentRepository,
            ServiceProviderProfileRepository profileRepository,
            RealtimeNotificationService notificationService,
            BusinessEventPublisher businessEventPublisher) {

        this.assignmentRepository = assignmentRepository;
        this.profileRepository = profileRepository;
        this.notificationService = notificationService;
        this.businessEventPublisher = businessEventPublisher;
    }

    @Transactional(propagation = Propagation.MANDATORY)
    public void cancelAssignedRequest(
            AssistanceRequest request,
            Long customerId,
            String reason) {

        // Caller must already hold the request lock.

        if (!request.getCustomer().getId().equals(customerId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Assistance request not found"
            );
        }

        if (request.getStatus() != RequestStatus.ASSIGNED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Request is not assigned"
            );
        }

        ServiceAssignment initial = assignmentRepository
                .findByRequest_Id(request.getId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.CONFLICT,
                                "Assignment not found"
                        )
                );

        // Lock mechanic before assignment.

        ServiceProviderProfile mechanic = profileRepository
                .findByIdForUpdate(initial.getMechanic().getId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mechanic profile not found"
                        )
                );

        ServiceAssignment assignment = assignmentRepository
                .findByIdForUpdate(initial.getId())
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assignment not found"
                        )
                );

        if (!CANCELLABLE.contains(assignment.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Cancellation is not permitted after repair starts. Contact administrator."
            );
        }

        LocalDateTime now = LocalDateTime.now();

        assignment.setStatus(AssignmentStatus.CANCELLED);
        assignment.setCancelledAt(now);

        request.setStatus(RequestStatus.CANCELLED);
        request.setCancellationReason(reason.trim());

        boolean eligible =
                mechanic.getVerificationStatus()
                        == VerificationStatus.APPROVED

                && mechanic.getUser().getAccountStatus()
                        == AccountStatus.ACTIVE

                && mechanic.getLatitude() != null

                && mechanic.getLongitude() != null

                && mechanic.getLastLocationAt() != null

                && !mechanic.getLastLocationAt()
                        .isBefore(now.minusMinutes(15))

                && !mechanic.getLastLocationAt()
                        .isAfter(now);

        mechanic.setAvailabilityStatus(
                eligible
                        ? AvailabilityStatus.AVAILABLE
                        : AvailabilityStatus.OFFLINE
        );

        profileRepository.save(mechanic);

        assignmentRepository.saveAndFlush(assignment);

        // Existing WebSocket notifications.

        notificationService.notifyUser(
                customerId,
                "/queue/assignment-updates",
                "ASSISTANCE_CANCELLED",
                assignment.getId(),
                "Your assistance request has been cancelled."
        );

        notificationService.notifyUser(
                mechanic.getUser().getId(),
                "/queue/assignment-updates",
                "ASSISTANCE_CANCELLED",
                assignment.getId(),
                "Customer cancelled the assistance request."
        );

        // New business event.

        businessEventPublisher.publish(
                new AssistanceCancelledEvent(
                        request.getId(),
                        assignment.getId(),
                        customerId,
                        mechanic.getUser().getId(),
                        reason.trim(),
                        Instant.now()
                )
        );
    }
}