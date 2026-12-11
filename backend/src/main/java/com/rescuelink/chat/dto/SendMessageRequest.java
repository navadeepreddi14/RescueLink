package com.rescuelink.chat.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

public record SendMessageRequest(

        @NotNull
        @Positive
        Long assignmentId,

        @NotBlank
        @Size(max = 64)
        String clientMessageId,

        @NotBlank
        @Size(max = 2000)
        String content

) {
}