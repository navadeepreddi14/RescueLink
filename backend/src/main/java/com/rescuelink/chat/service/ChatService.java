package com.rescuelink.chat.service;

import java.time.Instant;
import java.time.LocalDateTime;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.assignment.entity.ServiceAssignment;
import com.rescuelink.assignment.service.AssignmentAccessService;
import com.rescuelink.chat.dto.MessageResponse;
import com.rescuelink.chat.dto.SendMessageRequest;
import com.rescuelink.chat.entity.Message;
import com.rescuelink.chat.repository.MessageRepository;
import com.rescuelink.common.enums.MessageType;
import com.rescuelink.event.BusinessEventPublisher;
import com.rescuelink.event.model.ChatMessageCreatedEvent;
import com.rescuelink.notification.service.RealtimeNotificationService;
import com.rescuelink.user.entity.User;
import com.rescuelink.user.repository.UserRepository;

@Service
@Transactional
public class ChatService {

    private final MessageRepository messageRepository;
    private final AssignmentAccessService accessService;
    private final RealtimeNotificationService notificationService;
    private final UserRepository userRepository;
    private final BusinessEventPublisher businessEventPublisher;

    public ChatService(
            MessageRepository messageRepository,
            AssignmentAccessService accessService,
            RealtimeNotificationService notificationService,
            UserRepository userRepository,
            BusinessEventPublisher businessEventPublisher) {

        this.messageRepository = messageRepository;
        this.accessService = accessService;
        this.notificationService = notificationService;
        this.userRepository = userRepository;
        this.businessEventPublisher = businessEventPublisher;
    }

    // SEND MESSAGE

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public MessageResponse sendMessage(
            Long senderId,
            SendMessageRequest dto) {

        // Serialize message creation for the same sender.

        userRepository.findByIdForUpdate(senderId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Sender not found"
                        )
                );

        ServiceAssignment assignment =
                accessService.lockAssignment(dto.assignmentId());

        accessService.requireParticipant(
                assignment,
                senderId
        );

        String content = dto.content().trim();

        // Prevent duplicate messages.

        var existing = messageRepository
                .findBySender_IdAndClientMessageId(
                        senderId,
                        dto.clientMessageId()
                );

        if (existing.isPresent()) {

            Message previous = existing.get();

            if (!previous.getAssignment().getId()
                    .equals(dto.assignmentId())
                    || !previous.getContent().equals(content)) {

                throw new ResponseStatusException(
                        HttpStatus.CONFLICT,
                        "Client message ID has already been used"
                );
            }

            // Do not publish a duplicate event.

            return MessageResponse.from(previous);
        }

        accessService.requireActiveAssignment(assignment);

        User sender =
                accessService.getSender(
                        assignment,
                        senderId
                );

        User receiver =
                accessService.getReceiver(
                        assignment,
                        senderId
                );

        Message message = new Message();

        message.setAssignment(assignment);
        message.setSender(sender);
        message.setReceiver(receiver);

        message.setClientMessageId(
                dto.clientMessageId()
        );

        message.setContent(content);
        message.setMessageType(MessageType.TEXT);
        message.setRead(false);

        Message saved =
                messageRepository.saveAndFlush(message);

        // Existing WebSocket notifications.

        notificationService.notifyUser(
                receiver.getId(),
                "/queue/messages",
                "MESSAGE_CREATED",
                saved.getId(),
                "New chat message received"
        );

        notificationService.notifyUser(
                sender.getId(),
                "/queue/messages",
                "MESSAGE_CREATED",
                saved.getId(),
                "Message sent successfully"
        );

        // New business event.

        businessEventPublisher.publish(
                new ChatMessageCreatedEvent(
                        saved.getId(),
                        assignment.getId(),
                        sender.getId(),
                        receiver.getId(),
                        Instant.now()
                )
        );

        return MessageResponse.from(saved);
    }

    // GET CHAT HISTORY

    @Transactional(readOnly = true)
    public Page<MessageResponse> getMessages(
            Long userId,
            Long assignmentId,
            int page,
            int size) {

        if (page < 0 || size < 1 || size > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid pagination parameters"
            );
        }

        ServiceAssignment assignment =
                accessService.requireAssignment(assignmentId);

        accessService.requireParticipant(
                assignment,
                userId
        );

        return messageRepository
                .findByAssignment_IdOrderBySentAtDescIdDesc(
                        assignmentId,
                        PageRequest.of(page, size)
                )
                .map(MessageResponse::from);
    }

    // MARK MESSAGE AS READ

    public MessageResponse markAsRead(
            Long userId,
            Long messageId) {

        Message message = messageRepository
                .findById(messageId)
                .orElseThrow(() ->
                        new ResponseStatusException(
                                HttpStatus.NOT_FOUND,
                                "Message not found"
                        )
                );

        if (!message.getReceiver().getId().equals(userId)) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Message not found"
            );
        }

        if (Boolean.TRUE.equals(message.getRead())) {

            return MessageResponse.from(message);
        }

        message.setRead(true);

        message.setReadAt(
                LocalDateTime.now()
        );

        Message saved =
                messageRepository.saveAndFlush(message);

        notificationService.notifyUser(
                saved.getSender().getId(),
                "/queue/messages",
                "MESSAGE_READ",
                saved.getId(),
                "Message has been read"
        );

        return MessageResponse.from(saved);
    }
}