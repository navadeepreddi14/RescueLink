package com.rescuelink.tracking.controller;

import jakarta.validation.Valid;

import org.springframework.data.domain.Page;

import org.springframework.http.ResponseEntity;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.tracking.dto.LocationUpdateRequest;
import com.rescuelink.tracking.dto.LocationUpdateResponse;

import com.rescuelink.tracking.service.LocationTrackingService;

@RestController
@RequestMapping("/api/v1/assignments")
public class LocationTrackingController {

    private final LocationTrackingService trackingService;

    public LocationTrackingController(

            LocationTrackingService trackingService) {

        this.trackingService = trackingService;
    }


    // UPDATE LOCATION

    @PostMapping("/{id}/locations")
    @PreAuthorize("hasRole('MECHANIC')")
    public ResponseEntity<LocationUpdateResponse> updateLocation(

            @PathVariable Long id,

            @Valid @RequestBody LocationUpdateRequest request,

            Authentication authentication) {

        if (!id.equals(request.assignmentId())) {

            throw new ResponseStatusException(

                    HttpStatus.BAD_REQUEST,

                    "Assignment ID mismatch"
            );
        }

        Long userId =

                Long.valueOf(authentication.getName());

        LocationUpdateResponse response =

                trackingService.updateLocation(

                        userId,

                        request
                );

        return ResponseEntity

                .status(HttpStatus.CREATED)

                .body(response);
    }


    // GET LATEST LOCATION

    @GetMapping("/{id}/locations/latest")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<LocationUpdateResponse> getLatestLocation(

            @PathVariable Long id,

            Authentication authentication) {

        Long userId =

                Long.valueOf(authentication.getName());

        LocationUpdateResponse response =

                trackingService.getLatestLocation(

                        userId,

                        id
                );

        if (response == null) {

            return ResponseEntity.noContent().build();
        }

        return ResponseEntity.ok(response);
    }


    // GET LOCATION HISTORY

    @GetMapping("/{id}/locations/history")
    @PreAuthorize("hasRole('CUSTOMER')")
    public Page<LocationUpdateResponse> getLocationHistory(

            @PathVariable Long id,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size,

            Authentication authentication) {

        Long userId =

                Long.valueOf(authentication.getName());

        return trackingService.getLocationHistory(

                userId,

                id,

                page,

                size
        );
    }
}