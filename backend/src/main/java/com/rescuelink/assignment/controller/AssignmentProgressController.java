package com.rescuelink.assignment.controller;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import com.rescuelink.assignment.dto.AssignmentResponse;
import com.rescuelink.assignment.dto.CompleteWorkRequest;

import com.rescuelink.assignment.service.AssignmentProgressService;

@RestController
@RequestMapping("/api/v1/assignments")
public class AssignmentProgressController {

    private final AssignmentProgressService progressService;

    public AssignmentProgressController(

            AssignmentProgressService progressService) {

        this.progressService = progressService;
    }


    @PatchMapping("/{id}/start-travel")
    @PreAuthorize("hasRole('MECHANIC')")
    public AssignmentResponse startTravel(

            @PathVariable Long id,

            Authentication authentication) {

        return progressService.startTravel(

                getUserId(authentication),

                id
        );
    }


    @PatchMapping("/{id}/arrive")
    @PreAuthorize("hasRole('MECHANIC')")
    public AssignmentResponse arrive(

            @PathVariable Long id,

            Authentication authentication) {

        return progressService.arrive(

                getUserId(authentication),

                id
        );
    }


    @PatchMapping("/{id}/start-service")
    @PreAuthorize("hasRole('MECHANIC')")
    public AssignmentResponse startService(

            @PathVariable Long id,

            Authentication authentication) {

        return progressService.startService(

                getUserId(authentication),

                id
        );
    }


    @PatchMapping("/{id}/complete-work")
    @PreAuthorize("hasRole('MECHANIC')")
    public AssignmentResponse completeWork(

            @PathVariable Long id,

            @Valid @RequestBody CompleteWorkRequest request,

            Authentication authentication) {

        return progressService.completeWork(

                getUserId(authentication),

                id,

                request
        );
    }


    @PatchMapping("/{id}/confirm-completion")
    @PreAuthorize("hasRole('CUSTOMER')")
    public AssignmentResponse confirmCompletion(

            @PathVariable Long id,

            Authentication authentication) {

        return progressService.confirmCompletion(

                getUserId(authentication),

                id
        );
    }


    private Long getUserId(

            Authentication authentication) {

        return Long.valueOf(
                authentication.getName()
        );
    }
}