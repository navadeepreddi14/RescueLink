package com.rescuelink.event.model;

import java.math.BigDecimal;
import java.time.Instant;

public record ServiceCompletedEvent(

        Long requestId,

        Long assignmentId,

        Long customerId,

        Long mechanicId,

        Long mechanicUserId,

        BigDecimal finalCost,

        Instant occurredAt

) {
}