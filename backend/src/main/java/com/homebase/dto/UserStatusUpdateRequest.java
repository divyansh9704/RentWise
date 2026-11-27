package com.homebase.dto;

import jakarta.validation.constraints.NotNull;

public record UserStatusUpdateRequest(
    @NotNull(message = "Active status must be specified")
    Boolean isActive,
    String reason
) {}
