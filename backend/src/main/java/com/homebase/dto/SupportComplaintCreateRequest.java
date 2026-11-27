package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record SupportComplaintCreateRequest(
    @NotBlank(message = "Category is required")
    String category,
    String targetType,
    String targetId,
    Long relatedTicketId,
    @NotBlank(message = "Description is required")
    String description
) {}
