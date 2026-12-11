package com.rescuelink.assistance.controller;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.assistance.dto.*;
import com.rescuelink.assistance.service.AssistanceRequestService;

@RestController
@RequestMapping("/api/v1/assistance/requests")
@PreAuthorize("hasRole('CUSTOMER')")
public class AssistanceRequestController {

    private final AssistanceRequestService requestService;

    public AssistanceRequestController(
            AssistanceRequestService requestService) {

        this.requestService = requestService;
    }

    @PostMapping
    public ResponseEntity<AssistanceResponse> createRequest(

            Authentication authentication,

            @Valid @RequestBody CreateAssistanceRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(
                        requestService.createRequest(
                                getUserId(authentication),
                                request
                        )
                );
    }

    @GetMapping("/my")
    public Page<AssistanceResponse> getMyRequests(

            Authentication authentication,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size) {

        return requestService.getMyRequests(
                getUserId(authentication),
                page,
                size
        );
    }

    @GetMapping("/active")
    public ResponseEntity<AssistanceResponse> getActiveRequest(
            Authentication authentication) {

        AssistanceResponse response =
                requestService.getActiveRequest(
                        getUserId(authentication)
                );

        return response == null
                ? ResponseEntity.noContent().build()
                : ResponseEntity.ok(response);
    }

    @GetMapping("/{id}")
    public AssistanceResponse getRequest(

            Authentication authentication,

            @PathVariable Long id) {

        return requestService.getRequest(
                getUserId(authentication),
                id
        );
    }

    @PatchMapping("/{id}/cancel")
    public AssistanceResponse cancelRequest(

            Authentication authentication,

            @PathVariable Long id,

            @Valid @RequestBody CancelAssistanceRequest request) {

        return requestService.cancelRequest(
                getUserId(authentication),
                id,
                request
        );
    }

    private Long getUserId(
            Authentication authentication) {

        return Long.valueOf(
                authentication.getName()
        );
    }
}