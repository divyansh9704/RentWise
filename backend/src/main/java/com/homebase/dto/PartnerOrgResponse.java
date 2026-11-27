package com.homebase.dto;

import java.time.OffsetDateTime;

public record PartnerOrgResponse(
    Long id,
    String name,
    String businessType,
    String gstPanMasked,
    String operatingCities,
    String contactPhone,
    String contactEmail,
    String verificationStatus,
    String adminNotes,
    OffsetDateTime createdAt,
    String memberRole
) {}
