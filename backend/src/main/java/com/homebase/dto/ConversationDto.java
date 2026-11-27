package com.homebase.dto;

import java.time.OffsetDateTime;

public record ConversationDto(
    String id,
    Long listingId,
    String listingTitle,
    Long renterId,
    String renterName,
    Long partnerOrgId,
    String partnerOrgName,
    OffsetDateTime lastMessageAt,
    OffsetDateTime createdAt
) {}
