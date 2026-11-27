package com.homebase.dto;

import java.time.OffsetDateTime;

public record SupportComplaintDto(
    Long id,
    String complaintReference,
    Long renterId,
    String renterName,
    String renterEmail,
    String category,
    String targetType,
    String targetId,
    Long relatedTicketId,
    String relatedTicketNumber,
    String description,
    String status,
    Long supervisorId,
    String supervisorName,
    String investigationNotes,
    String resolutionNotes,
    String renterVisibleUpdate,
    Boolean hiddenByRenter,
    Boolean archivedBySupervisor,
    OffsetDateTime createdAt,
    OffsetDateTime resolvedAt
) {}
