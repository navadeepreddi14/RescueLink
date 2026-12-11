package com.rescuelink.event;

import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Component
public class BusinessEventPublisher {

    private final ApplicationEventPublisher eventPublisher;

    public BusinessEventPublisher(
            ApplicationEventPublisher eventPublisher) {

        this.eventPublisher = eventPublisher;
    }

    public void publish(Object event) {

        if (event == null) {

            throw new IllegalArgumentException(
                    "Business event cannot be null"
            );
        }

        if (!TransactionSynchronizationManager
                .isActualTransactionActive()) {

            throw new IllegalStateException(
                    "Business events must be published inside an active transaction"
            );
        }

        eventPublisher.publishEvent(event);
    }
}