package com.rescuelink.notification.service;

import java.time.Instant;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import com.rescuelink.event.RealtimeNotificationEvent;

@Service
public class RealtimeNotificationService {

    private final ApplicationEventPublisher publisher;

    public RealtimeNotificationService(
            ApplicationEventPublisher publisher) {

        this.publisher = publisher;
    }

    public void notifyUser(

            Long userId,

            String destination,

            String eventType,

            Long referenceId,

            String message) {

        publisher.publishEvent(

                new RealtimeNotificationEvent(

                        userId,

                        destination,

                        eventType,

                        referenceId,

                        message,

                        Instant.now()
                )
        );
    }
}