package com.rescuelink.event.model;

import java.time.Instant;

import com.rescuelink.common.enums.ServiceType;

public record AssistanceCreatedEvent(

        Long requestId,

        Long customerId,

        String requestReference,

        ServiceType serviceType,

        Instant occurredAt

) {
}