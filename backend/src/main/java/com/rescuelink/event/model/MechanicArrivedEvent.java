package com.rescuelink.event.model;

import java.time.Instant;

public record MechanicArrivedEvent(

        Long requestId,

        Long assignmentId,

        Long customerId,

        Long mechanicUserId,

        Instant occurredAt

) {
}