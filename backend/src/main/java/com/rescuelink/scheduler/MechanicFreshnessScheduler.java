package com.rescuelink.scheduler;

import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

import com.rescuelink.common.enums.AvailabilityStatus;
import com.rescuelink.common.enums.VerificationStatus;

@Component
public class MechanicFreshnessScheduler {

    private static final Logger log =
            LoggerFactory.getLogger(
                    MechanicFreshnessScheduler.class
            );

    private final ServiceProviderProfileRepository profileRepository;

    private final MechanicFreshnessService freshnessService;

    public MechanicFreshnessScheduler(
            ServiceProviderProfileRepository profileRepository,
            MechanicFreshnessService freshnessService) {

        this.profileRepository = profileRepository;

        this.freshnessService = freshnessService;
    }

    @Scheduled(
        fixedDelayString =
            "${rescuelink.scheduling.location-freshness-delay-ms:60000}"
    )
    public void checkMechanicLocations() {

        List<ServiceProviderProfile> mechanics =
                profileRepository
                        .findByVerificationStatusAndAvailabilityStatus(
                                VerificationStatus.APPROVED,
                                AvailabilityStatus.AVAILABLE
                        );

        int offlineCount = 0;

        for (ServiceProviderProfile mechanic : mechanics) {

            try {

                boolean updated =
                        freshnessService.markOfflineIfStale(
                                mechanic.getId()
                        );

                if (updated) {

                    offlineCount++;
                }

            } catch (Exception exception) {

                log.error(
                        "Failed to check mechanic location {}",
                        mechanic.getId(),
                        exception
                );
            }
        }

        if (offlineCount > 0) {

            log.info(
                    "Marked {} mechanics offline due to stale locations",
                    offlineCount
            );
        }
    }
}