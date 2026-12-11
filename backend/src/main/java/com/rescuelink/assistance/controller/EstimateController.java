package com.rescuelink.assistance.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.matching.dto.MatchingRequest;
import com.rescuelink.matching.dto.NearbyMechanicResponse;
import com.rescuelink.matching.service.MechanicMatchingService;

@RestController
@RequestMapping("/api/v1/assistance")
@PreAuthorize("hasRole('CUSTOMER')")
public class EstimateController {

    private final MechanicMatchingService matchingService;

    public EstimateController(
            MechanicMatchingService matchingService) {

        this.matchingService = matchingService;
    }

    @PostMapping("/estimate")
    public List<NearbyMechanicResponse> estimate(

            @Valid @RequestBody MatchingRequest request) {

        return matchingService.findNearby(request);
    }
}