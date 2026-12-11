package com.rescuelink.assignment.service;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.repository.ServiceAssignmentRepository;

import com.rescuelink.common.enums.AssignmentStatus;
import com.rescuelink.user.entity.User;

@Service
public class AssignmentAccessService {

    private final ServiceAssignmentRepository repository;

    public AssignmentAccessService(
            ServiceAssignmentRepository repository) {

        this.repository = repository;
    }

    public ServiceAssignment requireAssignment(Long assignmentId) {

        return repository.findById(assignmentId)

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assignment not found"
                        )
                );
    }

    public ServiceAssignment lockAssignment(Long assignmentId) {

        return repository.findByIdForUpdate(assignmentId)

                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Assignment not found"
                        )
                );
    }

    public boolean isCustomer(
            ServiceAssignment assignment,
            Long userId) {

        return assignment.getRequest()
                .getCustomer()
                .getId()
                .equals(userId);
    }

    public boolean isMechanic(
            ServiceAssignment assignment,
            Long userId) {

        return assignment.getMechanic()
                .getUser()
                .getId()
                .equals(userId);
    }

    public void requireParticipant(
            ServiceAssignment assignment,
            Long userId) {

        if (!isCustomer(assignment, userId)
                && !isMechanic(assignment, userId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Assignment not found"
            );
        }
    }

    public void requireActiveAssignment(
            ServiceAssignment assignment) {

        if (assignment.getStatus() == AssignmentStatus.COMPLETED
                || assignment.getStatus() == AssignmentStatus.CANCELLED) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Assignment is no longer active"
            );
        }
    }

    public User getSender(
            ServiceAssignment assignment,
            Long userId) {

        requireParticipant(assignment, userId);

        if (isCustomer(assignment, userId)) {

            return assignment.getRequest().getCustomer();
        }

        return assignment.getMechanic().getUser();
    }

    public User getReceiver(
            ServiceAssignment assignment,
            Long senderId) {

        requireParticipant(assignment, senderId);

        if (isCustomer(assignment, senderId)) {

            return assignment.getMechanic().getUser();
        }

        return assignment.getRequest().getCustomer();
    }
}