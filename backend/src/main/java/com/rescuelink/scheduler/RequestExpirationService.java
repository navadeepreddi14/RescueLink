package com.rescuelink.scheduler;

import java.time.Instant;
import java.time.LocalDateTime;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;
import com.rescuelink.common.enums.RequestStatus;
import com.rescuelink.event.BusinessEventPublisher;
import com.rescuelink.event.model.AssistanceExpiredEvent;
import com.rescuelink.notification.service.RealtimeNotificationService;

@Service
public class RequestExpirationService {

    private final AssistanceRequestRepository requestRepository;
    private final RealtimeNotificationService notificationService;
    private final BusinessEventPublisher businessEventPublisher;

    public RequestExpirationService(
            AssistanceRequestRepository requestRepository,
            RealtimeNotificationService notificationService,
            BusinessEventPublisher businessEventPublisher) {

        this.requestRepository = requestRepository;
        this.notificationService = notificationService;
        this.businessEventPublisher = businessEventPublisher;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public boolean expireRequest(Long requestId) {

        AssistanceRequest request = requestRepository
                .findByIdForUpdate(requestId)
                .orElse(null);

        if (request == null) {

            return false;
        }

        // Only searching requests can expire.

        if (request.getStatus() != RequestStatus.SEARCHING) {

            return false;
        }

        LocalDateTime now = LocalDateTime.now();

        // Revalidate after acquiring the database lock.

        if (request.getExpiresAt().isAfter(now)) {

            return false;
        }

        request.setStatus(RequestStatus.EXPIRED);

        requestRepository.saveAndFlush(request);

        // Existing real-time notification.

        notificationService.notifyUser(
                request.getCustomer().getId(),
                "/queue/notifications",
                "ASSISTANCE_EXPIRED",
                request.getId(),
                "No mechanic accepted your assistance request before expiration."
        );

        // New business event.

        businessEventPublisher.publish(
                new AssistanceExpiredEvent(
                        request.getId(),
                        request.getCustomer().getId(),
                        request.getRequestReference(),
                        Instant.now()
                )
        );

        return true;
    }
}