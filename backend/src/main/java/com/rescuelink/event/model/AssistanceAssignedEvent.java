package com.rescuelink.event.model;

import java.time.Instant;

public record AssistanceAssignedEvent(

        Long requestId,

        Long assignmentId,

        Long customerId,

        Long mechanicId,

        Long mechanicUserId,

        Instant occurredAt

) {
}