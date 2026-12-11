package com.rescuelink.chat.controller;

import java.security.Principal;
import java.util.Map;

import jakarta.validation.Valid;

import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.handler.annotation.MessageExceptionHandler;

import org.springframework.messaging.simp.annotation.SendToUser;

import org.springframework.stereotype.Controller;
import org.springframework.web.server.ResponseStatusException;

import com.rescuelink.chat.dto.SendMessageRequest;
import com.rescuelink.chat.service.ChatService;

@Controller
public class ChatWebSocketController {

    private final ChatService chatService;

    public ChatWebSocketController(ChatService chatService) {

        this.chatService = chatService;
    }

    @MessageMapping("/chat.send")
    public void sendMessage(

            @Valid @Payload SendMessageRequest request,

            Principal principal) {

        Long senderId =
                Long.valueOf(principal.getName());

        chatService.sendMessage(
                senderId,
                request
        );
    }

    @MessageExceptionHandler(Exception.class)
    @SendToUser(value = "/queue/errors", broadcast = false)
    public Map<String, String> handleError(Exception exception) {

        String message = "Unable to process chat message";

        if (exception instanceof ResponseStatusException statusException) {

            if (statusException.getReason() != null) {

                message = statusException.getReason();
            }
        }

        return Map.of(

                "eventType", "CHAT_ERROR",

                "message", message
        );
    }
}