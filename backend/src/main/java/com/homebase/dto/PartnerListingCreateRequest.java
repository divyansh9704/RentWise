package com.homebase.dto;

import com.homebase.model.Listing;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record PartnerListingCreateRequest(
    @NotBlank String title,
    String description,
    @NotBlank String address,
    @NotBlank String neighbourhood,
    @NotNull @Positive BigDecimal price,
    BigDecimal depositAmount,
    @NotNull Integer bedrooms,
    BigDecimal bathrooms,
    Integer sqft,
    Listing.ListingType type,
    BigDecimal latitude,
    BigDecimal longitude,
    String imageUrl,
    String roomType,
    Boolean foodIncluded,
    Boolean internetIncluded,
    String amenities
) {}
