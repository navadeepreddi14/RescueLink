package com.rescuelink.event.listener;

import java.util.Map;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.messaging.simp.SimpMessagingTemplate;

import org.springframework.stereotype.Component;

import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.rescuelink.event.RealtimeNotificationEvent;

@Component
public class RealtimeNotificationListener {

    private static final Logger log =
            LoggerFactory.getLogger(
                    RealtimeNotificationListener.class
            );

    private final SimpMessagingTemplate messagingTemplate;

    public RealtimeNotificationListener(
            SimpMessagingTemplate messagingTemplate) {

        this.messagingTemplate = messagingTemplate;
    }

    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void handleNotification(
            RealtimeNotificationEvent event) {

        try {

            messagingTemplate.convertAndSendToUser(

                    event.recipientUserId().toString(),

                    event.destination(),

                    Map.of(

                            "eventType", event.eventType(),

                            "referenceId", event.referenceId(),

                            "message", event.message(),

                            "timestamp",
                            event.timestamp().toString()
                    )
            );

        } catch (RuntimeException exception) {

            log.warn(
                    "Real-time notification delivery failed for user {}",
                    event.recipientUserId(),
                    exception
            );
        }
    }
}