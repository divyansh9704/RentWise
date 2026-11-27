package com.homebase.dto;

import java.time.OffsetDateTime;

public record EnquiryResponse(
    Long id,
    Long listingId,
    String listingTitle,
    Long renterId,
    String renterName,
    String renterEmail,
    Long partnerOrgId,
    String moveInDate,
    String message,
    String status,
    OffsetDateTime createdAt
) {}
