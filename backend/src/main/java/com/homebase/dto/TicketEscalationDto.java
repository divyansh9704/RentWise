package com.homebase.dto;

import java.time.OffsetDateTime;

public record TicketEscalationDto(
    Long id,
    Long ticketId,
    String ticketNumber,
    String ticketSubject,
    Long escalatedById,
    String escalatedByName,
    Long supervisorId,
    String supervisorName,
    String reason,
    String priority,
    String status,
    String supervisorNotes,
    OffsetDateTime createdAt,
    OffsetDateTime resolvedAt
) {}
