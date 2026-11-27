package com.homebase.dto;

import java.time.OffsetDateTime;

public record VisitResponse(
    Long id,
    Long listingId,
    String listingTitle,
    Long renterId,
    String renterName,
    String renterEmail,
    Long partnerOrgId,
    String preferredDate,
    String preferredTimeSlot,
    String notes,
    String status,
    OffsetDateTime createdAt
) {}
