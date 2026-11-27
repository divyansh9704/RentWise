package com.homebase.dto;

import jakarta.validation.constraints.NotBlank;

public record PartnerOrgRegisterRequest(
    @NotBlank String name,
    @NotBlank String businessType,
    String gstPan,
    @NotBlank String operatingCities,
    String contactPhone,
    String contactEmail
) {}
