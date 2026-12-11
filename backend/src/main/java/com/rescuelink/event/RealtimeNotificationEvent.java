package com.rescuelink.event;

import java.time.Instant;

public record RealtimeNotificationEvent(

        Long recipientUserId,

        String destination,

        String eventType,

        Long referenceId,

        String message,

        Instant timestamp

) {
}