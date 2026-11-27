package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record VisitCreateRequest(
    @NotNull Long listingId,
    @NotBlank String preferredDate,
    @NotBlank String preferredTimeSlot,
    String notes
) {}
