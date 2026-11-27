package com.homebase.controller;

import com.homebase.dto.ListingDto;
import com.homebase.dto.PartnerListingCreateRequest;
import com.homebase.dto.PartnerOrgRegisterRequest;
import com.homebase.dto.PartnerOrgResponse;
import com.homebase.service.ListingService;
import com.homebase.service.PartnerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/partner")
@RequiredArgsConstructor
@Tag(name = "Partner", description = "Property Partner Organization and Listing Lifecycle")
public class PartnerController {

    private final PartnerService partnerService;
    private final ListingService listingService;

    @PostMapping("/register-org")
    @Operation(summary = "Register a new partner organization (individual landlord or agency)")
    public ResponseEntity<PartnerOrgResponse> registerOrganization(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody PartnerOrgRegisterRequest request) {
        PartnerOrgResponse response = partnerService.registerOrganization(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/org/status")
    @Operation(summary = "Get the current user's partner organization and approval status")
    public ResponseEntity<PartnerOrgResponse> getOrganizationStatus(
            @AuthenticationPrincipal UserDetails userDetails) {
        PartnerOrgResponse response = partnerService.getOrganizationStatus(userDetails.getUsername());
        if (response == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/listings")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Create a new draft listing for the partner organization")
    public ResponseEntity<ListingDto> createListing(
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody PartnerListingCreateRequest request) {
        ListingDto listing = listingService.createPartnerListing(userDetails.getUsername(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(listing);
    }

    @GetMapping("/listings")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Get all listings owned by the partner organization")
    public ResponseEntity<Page<ListingDto>> getListings(
            @AuthenticationPrincipal UserDetails userDetails,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        Page<ListingDto> page = listingService.getPartnerListings(userDetails.getUsername(), pageable);
        return ResponseEntity.ok(page);
    }

    @PutMapping("/listings/{id}")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Update an existing draft or rejected listing")
    public ResponseEntity<ListingDto> updateListing(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails,
            @Valid @RequestBody PartnerListingCreateRequest request) {
        ListingDto listing = listingService.updatePartnerListing(id, userDetails.getUsername(), request);
        return ResponseEntity.ok(listing);
    }

    @PostMapping("/listings/{id}/submit")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Submit a draft listing for verification and publishing review")
    public ResponseEntity<ListingDto> submitForReview(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        ListingDto listing = listingService.submitForReview(id, userDetails.getUsername());
        return ResponseEntity.ok(listing);
    }

    @PostMapping("/listings/{id}/withdraw")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Withdraw a submitted listing back to draft")
    public ResponseEntity<ListingDto> withdrawListing(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        ListingDto listing = listingService.withdrawListing(id, userDetails.getUsername());
        return ResponseEntity.ok(listing);
    }

    @DeleteMapping("/listings/{id}")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Delete a draft or rejected listing")
    public ResponseEntity<Void> deleteListing(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {
        listingService.deletePartnerListing(id, userDetails.getUsername());
        return ResponseEntity.noContent().build();
    }
}
