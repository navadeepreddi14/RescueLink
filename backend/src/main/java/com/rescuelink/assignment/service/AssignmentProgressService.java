package com.rescuelink.assignment.service;

import java.time.Instant;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.assignment.dto.AssignmentResponse;
import com.rescuelink.assignment.dto.CompleteWorkRequest;
import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;
import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;
import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;
import com.rescuelink.common.enums.*;
import com.rescuelink.event.BusinessEventPublisher;
import com.rescuelink.event.model.MechanicArrivedEvent;
import com.rescuelink.event.model.ServiceCompletedEvent;
import com.rescuelink.notification.service.RealtimeNotificationService;

@Service
@Transactional(isolation = Isolation.READ_COMMITTED)
public class AssignmentProgressService {

    private final ServiceAssignmentRepository assignmentRepository;
    private final AssistanceRequestRepository requestRepository;
    private final ServiceProviderProfileRepository profileRepository;
    private final AssignmentAccessService accessService;
    private final AssignmentStateMachine stateMachine;
    private final RealtimeNotificationService notificationService;
    private final BusinessEventPublisher businessEventPublisher;

    public AssignmentProgressService(
            ServiceAssignmentRepository assignmentRepository,
            AssistanceRequestRepository requestRepository,
            ServiceProviderProfileRepository profileRepository,
            AssignmentAccessService accessService,
            AssignmentStateMachine stateMachine,
            RealtimeNotificationService notificationService,
            BusinessEventPublisher businessEventPublisher) {

        this.assignmentRepository = assignmentRepository;
        this.requestRepository = requestRepository;
        this.profileRepository = profileRepository;
        this.accessService = accessService;
        this.stateMachine = stateMachine;
        this.notificationService = notificationService;
        this.businessEventPublisher = businessEventPublisher;
    }

    // MECHANIC STARTS TRAVELLING

    public AssignmentResponse startTravel(
            Long mechanicUserId,
            Long assignmentId) {

        ServiceAssignment assignment =
                lockMechanicAssignment(
                        mechanicUserId,
                        assignmentId
                );

        stateMachine.validateTransition(
                assignment.getStatus(),
                AssignmentStatus.EN_ROUTE
        );

        assignment.setStatus(AssignmentStatus.EN_ROUTE);

        assignment.setStartedAt(
                LocalDateTime.now()
        );

        return saveAndNotify(
                assignment,
                "Mechanic has started travelling"
        );
    }

    // MECHANIC ARRIVES

    public AssignmentResponse arrive(
            Long mechanicUserId,
            Long assignmentId) {

        ServiceAssignment assignment =
                lockMechanicAssignment(
                        mechanicUserId,
                        assignmentId
                );

        stateMachine.validateTransition(
                assignment.getStatus(),
                AssignmentStatus.ARRIVED
        );

        assignment.setStatus(AssignmentStatus.ARRIVED);

        assignment.setArrivedAt(
                LocalDateTime.now()
        );

        return saveAndNotify(
                assignment,
                "Mechanic has arrived"
        );
    }

    // START REPAIR WORK

    public AssignmentResponse startService(
            Long mechanicUserId,
            Long assignmentId) {

        ServiceAssignment assignment =
                lockMechanicAssignment(
                        mechanicUserId,
                        assignmentId
                );

        stateMachine.validateTransition(
                assignment.getStatus(),
                AssignmentStatus.IN_PROGRESS
        );

        assignment.setStatus(
                AssignmentStatus.IN_PROGRESS
        );

        assignment.setWorkStartedAt(
                LocalDateTime.now()
        );

        return saveAndNotify(
                assignment,
                "Repair work has started"
        );
    }

    // COMPLETE REPAIR AND SUBMIT FINAL COST

    public AssignmentResponse completeWork(
            Long mechanicUserId,
            Long assignmentId,
            CompleteWorkRequest dto) {

        ServiceAssignment assignment =
                lockMechanicAssignment(
                        mechanicUserId,
                        assignmentId
                );

        stateMachine.validateTransition(
                assignment.getStatus(),
                AssignmentStatus.AWAITING_CONFIRMATION
        );

        assignment.setFinalCost(dto.finalCost());

        assignment.setServiceNotes(
                dto.serviceNotes().trim()
        );

        assignment.setWorkCompletedAt(
                LocalDateTime.now()
        );

        assignment.setStatus(
                AssignmentStatus.AWAITING_CONFIRMATION
        );

        return saveAndNotify(
                assignment,
                "Repair completed. Customer confirmation required"
        );
    }

    // CUSTOMER CONFIRMS COMPLETION

    public AssignmentResponse confirmCompletion(
            Long customerId,
            Long assignmentId) {

        ServiceAssignment initial =
                accessService.requireAssignment(assignmentId);

        requireCustomer(initial, customerId);

        Long requestId =
                initial.getRequest().getId();

        Long mechanicId =
                initial.getMechanic().getId();

        // Lock request first.

        AssistanceRequest request = requestRepository
                .findByIdForUpdate(requestId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assistance request not found"
                        )
                );

        // Lock mechanic second.

        ServiceProviderProfile mechanic = profileRepository
                .findByIdForUpdate(mechanicId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Mechanic profile not found"
                        )
                );

        // Lock assignment third.

        ServiceAssignment assignment =
                accessService.lockAssignment(assignmentId);

        requireCustomer(assignment, customerId);

        stateMachine.validateTransition(
                assignment.getStatus(),
                AssignmentStatus.COMPLETED
        );

        if (request.getStatus() != RequestStatus.ASSIGNED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Assistance request is not assigned"
            );
        }

        if (assignment.getFinalCost() == null) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Final service cost is missing"
            );
        }

        LocalDateTime now = LocalDateTime.now();

        assignment.setStatus(AssignmentStatus.COMPLETED);
        assignment.setCompletedAt(now);

        request.setStatus(RequestStatus.COMPLETED);

        boolean eligible =
                mechanic.getVerificationStatus()
                        == VerificationStatus.APPROVED

                && mechanic.getUser().getAccountStatus()
                        == AccountStatus.ACTIVE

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

        requestRepository.save(request);
        profileRepository.save(mechanic);

        return saveAndNotify(
                assignment,
                "Service successfully completed"
        );
    }

    // MECHANIC OWNERSHIP VALIDATION

    private ServiceAssignment lockMechanicAssignment(
            Long mechanicUserId,
            Long assignmentId) {

        ServiceAssignment assignment =
                accessService.lockAssignment(assignmentId);

        if (!accessService.isMechanic(
                assignment,
                mechanicUserId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Assignment not found"
            );
        }

        return assignment;
    }

    // CUSTOMER OWNERSHIP VALIDATION

    private void requireCustomer(
            ServiceAssignment assignment,
            Long customerId) {

        if (!accessService.isCustomer(
                assignment,
                customerId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Assignment not found"
            );
        }
    }

    // SAVE AND PUBLISH EVENTS

    private AssignmentResponse saveAndNotify(
            ServiceAssignment assignment,
            String message) {

        ServiceAssignment saved =
                assignmentRepository.saveAndFlush(assignment);

        Long customerId =
                saved.getRequest()
                        .getCustomer()
                        .getId();

        Long mechanicUserId =
                saved.getMechanic()
                        .getUser()
                        .getId();

        // Existing WebSocket notifications.

        notificationService.notifyUser(
                customerId,
                "/queue/assignment-updates",
                "ASSIGNMENT_STATUS_UPDATED",
                saved.getId(),
                message
        );

        notificationService.notifyUser(
                mechanicUserId,
                "/queue/assignment-updates",
                "ASSIGNMENT_STATUS_UPDATED",
                saved.getId(),
                message
        );

        // New business events.

        if (saved.getStatus() == AssignmentStatus.ARRIVED) {

            businessEventPublisher.publish(
                    new MechanicArrivedEvent(
                            saved.getRequest().getId(),
                            saved.getId(),
                            customerId,
                            mechanicUserId,
                            Instant.now()
                    )
            );
        }

        if (saved.getStatus() == AssignmentStatus.COMPLETED) {

            businessEventPublisher.publish(
                    new ServiceCompletedEvent(
                            saved.getRequest().getId(),
                            saved.getId(),
                            customerId,
                            saved.getMechanic().getId(),
                            mechanicUserId,
                            saved.getFinalCost(),
                            Instant.now()
                    )
            );
        }

        return AssignmentResponse.from(saved);
    }
}