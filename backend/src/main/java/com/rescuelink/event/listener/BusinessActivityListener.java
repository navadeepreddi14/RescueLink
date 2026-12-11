package com.rescuelink.event.listener;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

import com.rescuelink.event.model.*;

@Component
public class BusinessActivityListener {

    private static final Logger log =
            LoggerFactory.getLogger(
                    BusinessActivityListener.class
            );

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onAssistanceCreated(
            AssistanceCreatedEvent event) {

        log.info(
                "EVENT ASSISTANCE_CREATED requestId={} customerId={}",
                event.requestId(),
                event.customerId()
        );
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onAssistanceAssigned(
            AssistanceAssignedEvent event) {

        log.info(
                "EVENT ASSISTANCE_ASSIGNED requestId={} assignmentId={} mechanicId={}",
                event.requestId(),
                event.assignmentId(),
                event.mechanicId()
        );
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onAssistanceCancelled(
            AssistanceCancelledEvent event) {

        log.info(
                "EVENT ASSISTANCE_CANCELLED requestId={} assignmentId={}",
                event.requestId(),
                event.assignmentId()
        );
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onAssistanceExpired(
            AssistanceExpiredEvent event) {

        log.info(
                "EVENT ASSISTANCE_EXPIRED requestId={}",
                event.requestId()
        );
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onMechanicArrived(
            MechanicArrivedEvent event) {

        log.info(
                "EVENT MECHANIC_ARRIVED assignmentId={}",
                event.assignmentId()
        );
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onServiceCompleted(
            ServiceCompletedEvent event) {

        log.info(
                "EVENT SERVICE_COMPLETED assignmentId={}",
                event.assignmentId()
        );
    }

    @Async("notificationExecutor")
    @TransactionalEventListener(
            phase = TransactionPhase.AFTER_COMMIT
    )
    public void onChatMessageCreated(
            ChatMessageCreatedEvent event) {

        log.info(
                "EVENT CHAT_MESSAGE_CREATED messageId={} assignmentId={}",
                event.messageId(),
                event.assignmentId()
        );
    }
}