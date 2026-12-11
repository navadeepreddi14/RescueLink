package com.rescuelink.scheduler;

import java.time.LocalDateTime;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import com.rescuelink.assistance.entity.AssistanceRequest;
import com.rescuelink.assistance.repository.AssistanceRequestRepository;

import com.rescuelink.common.enums.RequestStatus;

@Component
public class RequestExpirationScheduler {

    private static final Logger log =
            LoggerFactory.getLogger(
                    RequestExpirationScheduler.class
            );

    private final AssistanceRequestRepository requestRepository;

    private final RequestExpirationService expirationService;

    public RequestExpirationScheduler(
            AssistanceRequestRepository requestRepository,
            RequestExpirationService expirationService) {

        this.requestRepository = requestRepository;

        this.expirationService = expirationService;
    }

    @Scheduled(
        fixedDelayString =
            "${rescuelink.scheduling.request-expiration-delay-ms:30000}"
    )
    public void expireSearchingRequests() {

        LocalDateTime now = LocalDateTime.now();

        List<AssistanceRequest> expiredRequests =
                requestRepository
                        .findByStatusAndExpiresAtLessThanEqual(
                                RequestStatus.SEARCHING,
                                now
                        );

        int expiredCount = 0;

        for (AssistanceRequest request : expiredRequests) {

            try {

                boolean expired =
                        expirationService.expireRequest(
                                request.getId()
                        );

                if (expired) {

                    expiredCount++;
                }

            } catch (Exception exception) {

                log.error(
                        "Failed to expire assistance request {}",
                        request.getId(),
                        exception
                );
            }
        }

        if (expiredCount > 0) {

            log.info(
                    "Automatically expired {} assistance requests",
                    expiredCount
            );
        }
    }
}