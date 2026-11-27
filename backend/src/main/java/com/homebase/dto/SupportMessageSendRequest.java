package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record SupportMessageSendRequest(
    @NotBlank(message = "Message text cannot be blank")
    String messageText,
    String clientMessageId
) {
    public SupportMessageSendRequest(String messageText) {
        this(messageText, null);
    }
}
