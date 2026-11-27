package com.homebase.dto;

import java.time.OffsetDateTime;

public record ChatMessageDto(
    Long id,
    String conversationId,
    Long senderId,
    String senderName,
    String senderRole,
    String messageText,
    Boolean isRead,
    OffsetDateTime createdAt
) {}
