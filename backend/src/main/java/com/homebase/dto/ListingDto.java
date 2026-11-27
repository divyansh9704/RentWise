package com.homebase.dto;

import com.homebase.model.Listing;

import java.math.BigDecimal;
import java.time.OffsetDateTime;

public record ListingDto(
        Long id,
        String title,
        String description,
        String address,
        String neighbourhood,
        BigDecimal price,
        Integer bedrooms,
        BigDecimal bathrooms,
        Integer sqft,
        Listing.ListingType type,
        BigDecimal latitude,
        BigDecimal longitude,
        String source,
        String imageUrl,
        BigDecimal electricityAvg,
        BigDecimal foodAvg,
        BigDecimal internetAvg,
        BigDecimal safetyScore,
        String amenities,
        String roomType,
        Boolean foodIncluded,
        Boolean internetIncluded,
        OffsetDateTime createdAt,
        BigDecimal fairnessScore,
        String publicationStatus,
        String rejectionReason,
        BigDecimal depositAmount,
        Long partnerOrgId,
        String partnerOrgName
) {
    public ListingDto(
            Long id,
            String title,
            String description,
            String address,
            String neighbourhood,
            BigDecimal price,
            Integer bedrooms,
            BigDecimal bathrooms,
            Integer sqft,
            Listing.ListingType type,
            BigDecimal latitude,
            BigDecimal longitude,
            String source,
            String imageUrl,
            BigDecimal electricityAvg,
            BigDecimal foodAvg,
            BigDecimal internetAvg,
            BigDecimal safetyScore,
            String amenities,
            String roomType,
            Boolean foodIncluded,
            Boolean internetIncluded,
            OffsetDateTime createdAt,
            BigDecimal fairnessScore
    ) {
        this(id, title, description, address, neighbourhood, price, bedrooms, bathrooms, sqft, type,
                latitude, longitude, source, imageUrl, electricityAvg, foodAvg, internetAvg, safetyScore,
                amenities, roomType, foodIncluded, internetIncluded, createdAt, fairnessScore,
                "ACTIVE", null, null, null, null);
    }
}
