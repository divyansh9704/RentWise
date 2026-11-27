package com.homebase.dto;

import java.time.OffsetDateTime;

public record SupportRatingDto(
    Long id,
    Long ticketId,
    Long renterId,
    String renterName,
    Long agentId,
    String agentName,
    Integer score,
    String feedback,
    OffsetDateTime createdAt
) {}
