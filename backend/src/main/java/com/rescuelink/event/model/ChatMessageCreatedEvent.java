package com.rescuelink.event.model;

import java.time.Instant;

public record ChatMessageCreatedEvent(

        Long messageId,

        Long assignmentId,

        Long senderId,

        Long receiverId,

        Instant occurredAt

) {
}