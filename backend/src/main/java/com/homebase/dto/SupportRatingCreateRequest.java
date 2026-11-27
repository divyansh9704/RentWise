package com.homebase.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;

public record SupportRatingCreateRequest(
    @NotNull(message = "Score is required")
    @Min(value = 1, message = "Minimum score is 1")
    @Max(value = 5, message = "Maximum score is 5")
    Integer score,
    String feedback
) {}
