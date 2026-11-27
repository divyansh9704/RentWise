package com.homebase.dto;

import java.time.OffsetDateTime;

public record TicketNoteDto(
    Long id,
    Long ticketId,
    Long authorId,
    String authorName,
    String noteText,
    Boolean isInternal,
    OffsetDateTime createdAt
) {}
