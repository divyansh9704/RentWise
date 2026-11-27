package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record IncidentReportCreateRequest(
    @NotBlank(message = "Incident type is required")
    String incidentType,
    Long subjectUserId,
    Long relatedTicketId,
    Long relatedComplaintId,
    String severity,
    @NotBlank(message = "Reason is required")
    String reason,
    String evidence
) {}
