package com.rescuelink.event.model;

import java.time.Instant;

public record AssistanceCancelledEvent(

        Long requestId,

        Long assignmentId,

        Long customerId,

        Long mechanicUserId,

        String reason,

        Instant occurredAt

) {
}