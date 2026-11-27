package com.homebase.dto;

import java.time.OffsetDateTime;

public record SupportMessageDto(
    Long id,
    Long ticketId,
    Long senderId,
    String senderName,
    String senderRole,
    String messageText,
    String clientMessageId,
    Boolean isRead,
    OffsetDateTime createdAt
) {}
