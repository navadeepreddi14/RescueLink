package com.rescuelink.event.model;

import java.time.Instant;

public record AssistanceExpiredEvent(

        Long requestId,

        Long customerId,

        String requestReference,

        Instant occurredAt

) {
}