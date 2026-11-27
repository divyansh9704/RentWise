package com.homebase.controller;

import com.homebase.dto.VisitCreateRequest;
import com.homebase.dto.VisitResponse;
import com.homebase.security.CustomUserDetails;
import com.homebase.service.VisitService;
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
@Tag(name = "Visits", description = "Property Visit Scheduling and Partner Confirmation Management")
public class VisitController {

    private final VisitService visitService;

    @PostMapping("/visits")
    @Operation(summary = "Schedule a visit request for a property listing")
    public ResponseEntity<VisitResponse> scheduleVisit(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody VisitCreateRequest request) {
        VisitResponse res = visitService.scheduleVisit(userDetails.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(res);
    }

    @GetMapping("/visits/my")
    @Operation(summary = "Get all scheduled visits for the authenticated tenant")
    public ResponseEntity<List<VisitResponse>> getMyVisits(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(visitService.getMyVisits(userDetails.getId()));
    }

    @GetMapping("/partner/visits")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Get all visit requests for partner's managed properties")
    public ResponseEntity<Page<VisitResponse>> getPartnerVisits(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @PageableDefault(size = 20, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(visitService.getPartnerVisits(userDetails.getId(), pageable));
    }

    @PutMapping("/partner/visits/{id}/status")
    @PreAuthorize("hasRole('PROPERTY_PARTNER') or hasRole('ADMIN')")
    @Operation(summary = "Update visit request status (e.g. CONFIRMED, RESCHEDULED, CANCELLED, COMPLETED)")
    public ResponseEntity<VisitResponse> updateVisitStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "CONFIRMED");
        return ResponseEntity.ok(visitService.updateVisitStatus(id, userDetails.getId(), status));
    }
}
