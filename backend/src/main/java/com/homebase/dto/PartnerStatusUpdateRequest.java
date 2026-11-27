package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record PartnerStatusUpdateRequest(
    @NotBlank(message = "Status must be specified")
    String status,
    String adminNotes
) {}
