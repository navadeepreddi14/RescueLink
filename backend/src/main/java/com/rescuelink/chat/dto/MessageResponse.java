package com.rescuelink.chat.dto;

import java.time.LocalDateTime;

import com.rescuelink.chat.entity.Message;
import com.rescuelink.common.enums.MessageType;

public record MessageResponse(

        Long id,

        Long assignmentId,

        Long senderId,

        String senderName,

        Long receiverId,

        String clientMessageId,

        String content,

        MessageType messageType,

        Boolean read,

        LocalDateTime sentAt,

        LocalDateTime readAt

) {

    public static MessageResponse from(Message message) {

        return new MessageResponse(

                message.getId(),

                message.getAssignment().getId(),

                message.getSender().getId(),

                message.getSender().getFullName(),

                message.getReceiver().getId(),

                message.getClientMessageId(),

                message.getContent(),

                message.getMessageType(),

                message.getRead(),

                message.getSentAt(),

                message.getReadAt()
        );
    }
}