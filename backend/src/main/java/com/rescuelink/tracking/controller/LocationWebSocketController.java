package com.rescuelink.tracking.controller;

import java.security.Principal;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;

import org.springframework.messaging.simp.annotation.SendToUser;

import org.springframework.stereotype.Controller;

import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.tracking.dto.LocationUpdateRequest;

import com.rescuelink.tracking.service.LocationTrackingService;

@Controller
public class LocationWebSocketController {

    private final LocationTrackingService trackingService;

    public LocationWebSocketController(

            LocationTrackingService trackingService) {

        this.trackingService = trackingService;
    }


    @MessageMapping("/location.update")
    public void updateLocation(

            @Valid @Payload LocationUpdateRequest request,

            Principal principal) {

        Long mechanicUserId =

                Long.valueOf(principal.getName());

        trackingService.updateLocation(

                mechanicUserId,

                request
        );
    }


    @MessageExceptionHandler(Exception.class)
    @SendToUser(
            value = "/queue/errors",
            broadcast = false
    )
    public Map<String, String> handleError(

            Exception exception) {

        String message =

                "Unable to update mechanic location";

        if (exception instanceof ResponseStatusException statusException) {

            if (statusException.getReason() != null) {

                message = statusException.getReason();
            }
        }

        return Map.of(

                "eventType", "LOCATION_ERROR",

                "message", message
        );
    }
}