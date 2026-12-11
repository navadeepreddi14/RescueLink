package com.rescuelink.scheduler;

import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import com.rescuelink.provider.entity.ServiceProviderProfile;
import com.rescuelink.provider.repository.ServiceProviderProfileRepository;

import com.rescuelink.common.enums.AvailabilityStatus;

import com.rescuelink.notification.service.RealtimeNotificationService;

@Service
public class MechanicFreshnessService {

    private final ServiceProviderProfileRepository profileRepository;

    private final RealtimeNotificationService notificationService;

    @Value("${rescuelink.scheduling.location-stale-minutes:15}")
    private long staleMinutes;

    public MechanicFreshnessService(
            ServiceProviderProfileRepository profileRepository,
            RealtimeNotificationService notificationService) {

        this.profileRepository = profileRepository;

        this.notificationService = notificationService;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean markOfflineIfStale(Long mechanicId) {

        ServiceProviderProfile profile = profileRepository
                .findByIdForUpdate(mechanicId)
                .orElse(null);

        if (profile == null) {

            return false;
        }

        // Never release a BUSY mechanic.

        if (profile.getAvailabilityStatus()
                != AvailabilityStatus.AVAILABLE) {

            return false;
        }

        LocalDateTime now = LocalDateTime.now();

        LocalDateTime cutoff =
                now.minusMinutes(staleMinutes);

        boolean stale =

                profile.getLatitude() == null

                || profile.getLongitude() == null

                || profile.getLastLocationAt() == null

                || profile.getLastLocationAt()
                        .isBefore(cutoff)

                || profile.getLastLocationAt()
                        .isAfter(now);

        if (!stale) {

            return false;
        }

        profile.setAvailabilityStatus(
                AvailabilityStatus.OFFLINE
        );

        profileRepository.saveAndFlush(profile);

        notificationService.notifyUser(
                profile.getUser().getId(),
                "/queue/notifications",
                "MECHANIC_LOCATION_STALE",
                profile.getId(),
                "Your location is stale. Update your location and become available again."
        );

        return true;
    }
}