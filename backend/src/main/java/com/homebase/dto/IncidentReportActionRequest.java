package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record IncidentReportActionRequest(
    @NotBlank(message = "Admin action is required")
    String adminAction, // NO_ACTION, INTERNAL_WARNING, FORMAL_ACCOUNT_WARNING, TEMPORARY_RESTRICTION, SUSPENSION, DEACTIVATION
    String adminNotes
) {}
