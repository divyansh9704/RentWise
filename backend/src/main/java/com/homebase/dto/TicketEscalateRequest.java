package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record TicketEscalateRequest(
    @NotBlank(message = "Reason for escalation is required")
    String reason,
    String priority,
    Long supervisorId,
    String supervisorNotes
) {}
