package com.rescuelink.assignment.controller;

import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.assignment.dto.AssignmentResponse;
import com.rescuelink.assignment.service.AssignmentService;
import com.rescuelink.common.enums.Role;

@RestController
@RequestMapping("/api/v1/assignments")
@PreAuthorize("hasAnyRole('CUSTOMER', 'MECHANIC')")
public class AssignmentController {

    private final AssignmentService assignmentService;

    public AssignmentController(
            AssignmentService assignmentService) {

        this.assignmentService = assignmentService;
    }

    @GetMapping("/{id}")
    public AssignmentResponse getAssignment(

            Authentication authentication,

            @PathVariable Long id) {

        return assignmentService.getAssignment(
                getUserId(authentication),
                id
        );
    }

    @GetMapping("/active")
    public ResponseEntity<AssignmentResponse> getActiveAssignment(
            Authentication authentication) {

        AssignmentResponse result =
                assignmentService.getActiveAssignment(

                        getUserId(authentication),

                        getRole(authentication)
                );

        return result == null
                ? ResponseEntity.noContent().build()
                : ResponseEntity.ok(result);
    }

    @GetMapping("/my")
    public Page<AssignmentResponse> getMyAssignments(

            Authentication authentication,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size) {

        return assignmentService.getMyAssignments(

                getUserId(authentication),

                getRole(authentication),

                page,

                size
        );
    }

    private Long getUserId(Authentication authentication) {

        return Long.valueOf(authentication.getName());
    }

    private Role getRole(Authentication authentication) {

        boolean mechanic = authentication.getAuthorities()

                .stream()

                .anyMatch(authority ->
                        authority.getAuthority()
                                .equals("ROLE_MECHANIC")
                );

        return mechanic ? Role.MECHANIC : Role.CUSTOMER;
    }
}