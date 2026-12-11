package com.rescuelink.chat.controller;

import org.springframework.data.domain.Page;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;

import org.springframework.web.bind.annotation.*;

import com.rescuelink.chat.dto.MessageResponse;
import com.rescuelink.chat.service.ChatService;

@RestController
@RequestMapping("/api/v1")
@PreAuthorize("hasAnyRole('CUSTOMER', 'MECHANIC')")
public class ChatController {

    private final ChatService chatService;

    public ChatController(ChatService chatService) {

        this.chatService = chatService;
    }

    @GetMapping("/assignments/{id}/messages")
    public Page<MessageResponse> getMessages(

            @PathVariable Long id,

            @RequestParam(defaultValue = "0") int page,

            @RequestParam(defaultValue = "20") int size,

            Authentication authentication) {

        Long userId =
                Long.valueOf(authentication.getName());

        return chatService.getMessages(
                userId,
                id,
                page,
                size
        );
    }

    @PatchMapping("/messages/{id}/read")
    public MessageResponse markAsRead(

            @PathVariable Long id,

            Authentication authentication) {

        Long userId =
                Long.valueOf(authentication.getName());

        return chatService.markAsRead(
                userId,
                id
        );
    }
}