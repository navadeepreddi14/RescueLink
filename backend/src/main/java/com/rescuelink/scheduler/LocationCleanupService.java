package com.rescuelink.scheduler;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.rescuelink.tracking.repository.LocationCleanupRepository;

@Service
public class LocationCleanupService {

    private final LocationCleanupRepository cleanupRepository;

    @Value("${rescuelink.scheduling.location-retention-days:30}")
    private long retentionDays;

    public LocationCleanupService(
            LocationCleanupRepository cleanupRepository) {

        this.cleanupRepository = cleanupRepository;
    }

    @Transactional
    public int cleanupOldLocations() {

        if (retentionDays < 1) {

            throw new IllegalStateException(
                    "Location retention must be at least one day"
            );
        }

        LocalDateTime cutoff =
                LocalDateTime.now().minusDays(retentionDays);

        return cleanupRepository.deleteOldLocationHistory(
                cutoff
        );
    }
}