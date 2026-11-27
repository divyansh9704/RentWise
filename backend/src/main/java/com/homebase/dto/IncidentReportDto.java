package com.homebase.dto;

import java.time.OffsetDateTime;

public record IncidentReportDto(
    Long id,
    String incidentReference,
    String incidentType,
    Long reportedById,
    String reportedByName,
    String reportedByRole,
    Long subjectUserId,
    String subjectUserName,
    String subjectUserEmail,
    Long relatedTicketId,
    Long relatedComplaintId,
    String severity,
    String reason,
    String evidence,
    String status,
    String adminNotes,
    String adminAction,
    OffsetDateTime createdAt,
    OffsetDateTime resolvedAt
) {}
