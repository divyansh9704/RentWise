package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record EnquiryCreateRequest(
    @NotNull Long listingId,
    String moveInDate,
    @NotBlank String message
) {}
