package com.homebase.dto;

import java.time.OffsetDateTime;

public record SupportTicketDto(
    Long id,
    String ticketNumber,
    Long renterId,
    String renterName,
    String renterEmail,
    String subject,
    String category,
    String initialSummary,
    String aiTranscript,
    String priority,
    String status,
    Long assignedAgentId,
    String assignedAgentName,
    Boolean escalatedToSupervisor,
    OffsetDateTime escalatedAt,
    OffsetDateTime resolvedAt,
    String resolutionSummary,
    String idempotencyKey,
    Integer satisfactionScore,
    OffsetDateTime reopenedAt,
    OffsetDateTime closedAt,
    Boolean hiddenByRenter,
    Boolean hiddenByEmployee,
    Boolean archivedBySupervisor,
    OffsetDateTime createdAt,
    OffsetDateTime updatedAt
) {}
