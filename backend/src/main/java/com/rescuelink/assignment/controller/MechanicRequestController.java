package com.rescuelink.assignment.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.assignment.dto.AssignmentResponse;
import com.rescuelink.assignment.dto.AvailableRequestResponse;
import com.rescuelink.assignment.service.AssignmentService;

@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasRole('MECHANIC')")
public class MechanicRequestController {

    private final AssignmentService assignmentService;

    public MechanicRequestController(
            AssignmentService assignmentService) {

        this.assignmentService = assignmentService;
    }

    @GetMapping("/mechanics/requests")
    public List<AvailableRequestResponse> getRequests(
            Authentication authentication) {

        return assignmentService.getAvailableRequests(
                Long.valueOf(authentication.getName())
        );
    }

    @PostMapping("/assistance/requests/{id}/accept")
    public ResponseEntity<AssignmentResponse> acceptRequest(

            Authentication authentication,

            @PathVariable Long id) {

        return ResponseEntity.status(HttpStatus.CREATED)

                .body(
                        assignmentService.acceptRequest(
                                Long.valueOf(authentication.getName()),
                                id
                        )
                );
    }
}