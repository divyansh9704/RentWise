package com.homebase.controller;

import com.homebase.dto.EnquiryCreateRequest;
import com.homebase.dto.EnquiryResponse;
import com.homebase.security.CustomUserDetails;
import com.homebase.service.EnquiryService;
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
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Enquiries", description = "Property Inquiries and Direct Tenant-Partner Communications")
public class EnquiryController {

    private final EnquiryService enquiryService;

    @PostMapping("/enquiries")
    @Operation(summary = "Submit a formal inquiry for a property listing")
    public ResponseEntity<EnquiryResponse> createEnquiry(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody EnquiryCreateRequest request) {
        EnquiryResponse res = enquiryService.createEnquiry(userDetails.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @GetMapping("/enquiries/my")
    @Operation(summary = "Get all inquiries sent by the authenticated tenant")
    public ResponseEntity<List<EnquiryResponse>> getMyEnquiries(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(enquiryService.getMyEnquiries(userDetails.getId()));
    }

    @GetMapping("/partner/enquiries")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Get all inquiries for partner's managed properties")
    public ResponseEntity<Page<EnquiryResponse>> getPartnerEnquiries(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(enquiryService.getPartnerEnquiries(userDetails.getId(), pageable));
    }

    @PutMapping("/partner/enquiries/{id}/status")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Update inquiry status (e.g. RESPONDED, CLOSED)")
    public ResponseEntity<EnquiryResponse> updateEnquiryStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "RESPONDED");
        return ResponseEntity.ok(enquiryService.updateStatus(id, userDetails.getId(), status));
    }
}
