package com.rescuelink.assignment.service;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.common.enums.AssignmentStatus;

@Component
public class AssignmentStateMachine {

    private static final Map<AssignmentStatus, AssignmentStatus>
            TRANSITIONS = Map.of(

                    AssignmentStatus.ACCEPTED,
                    AssignmentStatus.EN_ROUTE,

                    AssignmentStatus.EN_ROUTE,
                    AssignmentStatus.ARRIVED,

                    AssignmentStatus.ARRIVED,
                    AssignmentStatus.IN_PROGRESS,

                    AssignmentStatus.IN_PROGRESS,
                    AssignmentStatus.AWAITING_CONFIRMATION,

                    AssignmentStatus.AWAITING_CONFIRMATION,
                    AssignmentStatus.COMPLETED
            );

    public boolean canTransition(

            AssignmentStatus current,

            AssignmentStatus target) {

        return TRANSITIONS.get(current) == target;
    }

    public void validateTransition(

            AssignmentStatus current,

            AssignmentStatus target) {

        if (!canTransition(current, target)) {

            throw new ResponseStatusException(

                    HttpStatus.CONFLICT,

                    "Invalid assignment transition from "
                            + current
                            + " to "
                            + target
            );
        }
    }
}