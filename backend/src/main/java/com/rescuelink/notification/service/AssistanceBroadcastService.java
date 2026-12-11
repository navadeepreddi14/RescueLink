package com.rescuelink.notification.service;

import java.util.List;

import org.springframework.stereotype.Service;

import com.rescuelink.matching.dto.NearbyMechanicResponse;

import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

@Service
public class AssistanceBroadcastService {

    private final ServiceProviderProfileRepository profileRepository;

    private final RealtimeNotificationService notificationService;

    public AssistanceBroadcastService(

            ServiceProviderProfileRepository profileRepository,

            RealtimeNotificationService notificationService) {

        this.profileRepository = profileRepository;

        this.notificationService = notificationService;
    }

    public void broadcastRequest(

            Long requestId,

            List<NearbyMechanicResponse> mechanics) {

        for (NearbyMechanicResponse mechanic : mechanics) {

            profileRepository.findById(mechanic.mechanicId())

                    .ifPresent(profile ->

                            notificationService.notifyUser(

                                    profile.getUser().getId(),

                                    "/queue/assistance-requests",

                                    "ASSISTANCE_CREATED",

                                    requestId,

                                    "A new roadside assistance request is available."
                            )
                    );
        }
    }
}