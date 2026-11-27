package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record SupportTicketCreateRequest(
    @NotBlank String subject,
    @NotBlank String category,
    @NotBlank String initialSummary,
    String aiTranscript,
    String priority,
    String idempotencyKey
) {
    public SupportTicketCreateRequest(String subject, String category, String initialSummary) {
        this(subject, category, initialSummary, null, "MEDIUM", null);
    }
}
