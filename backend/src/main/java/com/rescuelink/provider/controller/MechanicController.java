package com.rescuelink.provider.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.provider.dto.*;
import com.rescuelink.provider.service.MechanicProfileService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/v1/mechanics")
@PreAuthorize("hasRole('MECHANIC')")
public class MechanicController {

    private final MechanicProfileService mechanicService;

    public MechanicController(
            MechanicProfileService mechanicService) {

        this.mechanicService = mechanicService;
    }

    @PostMapping("/profile")
    public ResponseEntity<MechanicProfileResponse> createProfile(
            Authentication authentication,
            @Valid @RequestBody MechanicProfileRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(mechanicService.createProfile(
                getUserId(authentication), request));
    }

    @GetMapping("/profile")
    public ResponseEntity<MechanicProfileResponse> getProfile(
            Authentication authentication) {

        return ResponseEntity.ok(
            mechanicService.getProfile(
                getUserId(authentication)));
    }

    @PutMapping("/profile")
    public ResponseEntity<MechanicProfileResponse> updateProfile(
            Authentication authentication,
            @Valid @RequestBody MechanicProfileRequest request) {

        return ResponseEntity.ok(
            mechanicService.updateProfile(
                getUserId(authentication), request));
    }

    @PatchMapping("/availability")
    public ResponseEntity<MechanicProfileResponse> updateAvailability(
            Authentication authentication,
            @Valid @RequestBody AvailabilityRequest request) {

        return ResponseEntity.ok(
            mechanicService.updateAvailability(
                getUserId(authentication), request));
    }

    @PatchMapping("/location")
    public ResponseEntity<MechanicProfileResponse> updateLocation(
            Authentication authentication,
            @Valid @RequestBody LocationRequest request) {

        return ResponseEntity.ok(
            mechanicService.updateLocation(
                getUserId(authentication), request));
    }

    private Long getUserId(Authentication authentication) {

        return Long.valueOf(authentication.getName());
    }
}