package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record SupportComplaintResolveRequest(
    @NotBlank(message = "Resolution notes are required")
    String resolutionNotes
) {}
