package com.rescuelink.matching.controller;

import java.util.List;

import jakarta.validation.Valid;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.rescuelink.matching.dto.MatchingRequest;
import com.rescuelink.matching.dto.NearbyMechanicResponse;
import com.rescuelink.matching.service.MechanicMatchingService;

@RestController
@RequestMapping("/api/v1/mechanics")
@PreAuthorize("hasRole('CUSTOMER')")
public class MatchingController {

    private final MechanicMatchingService matchingService;

    public MatchingController(
            MechanicMatchingService matchingService) {

        this.matchingService = matchingService;
    }

    @GetMapping("/nearby")
    public List<NearbyMechanicResponse> findNearby(

            @Valid @ModelAttribute MatchingRequest request) {

        return matchingService.findNearby(request);
    }
}