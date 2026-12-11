package com.rescuelink.scheduler;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class LocationCleanupScheduler {

    private static final Logger log =
            LoggerFactory.getLogger(
                    LocationCleanupScheduler.class
            );

    private final LocationCleanupService cleanupService;

    public LocationCleanupScheduler(
            LocationCleanupService cleanupService) {

        this.cleanupService = cleanupService;
    }

    @Scheduled(
        cron = "${rescuelink.scheduling.location-cleanup-cron:0 0 2 * * *}",
        zone = "${rescuelink.scheduling.time-zone:Asia/Kolkata}"
    )
    public void cleanupLocationHistory() {

        try {

            int deletedCount =
                    cleanupService.cleanupOldLocations();

            log.info(
                    "Location cleanup completed. Deleted {} old records",
                    deletedCount
            );

        } catch (Exception exception) {

            log.error(
                    "Location history cleanup failed",
                    exception
            );
        }
    }
}