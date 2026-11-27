package com.homebase.service;

import com.homebase.dto.VisitCreateRequest;
import com.homebase.dto.VisitResponse;
import com.homebase.model.Listing;
import com.homebase.model.PartnerMembership;
import com.homebase.model.User;
import com.homebase.model.VisitRequest;
import com.homebase.repository.ListingRepository;
import com.homebase.repository.PartnerMembershipRepository;
import com.homebase.repository.UserRepository;
import com.homebase.repository.VisitRequestRepository;
import com.homebase.websocket.RentWiseWebSocketSessionRegistry;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class VisitService {

    private final VisitRequestRepository visitRequestRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final PartnerMembershipRepository partnerMembershipRepository;
    private final RentWiseWebSocketSessionRegistry sessionRegistry;

    @Transactional
    public VisitResponse scheduleVisit(Long renterId, VisitCreateRequest req) {
        User renter = userRepository.findById(renterId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + renterId));

        Listing listing = listingRepository.findById(req.listingId())
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + req.listingId()));

        VisitRequest visit = VisitRequest.builder()
                .listing(listing)
                .renter(renter)
                .partnerOrganization(listing.getPartnerOrganization())
                .preferredDate(req.preferredDate())
                .preferredTimeSlot(req.preferredTimeSlot())
                .notes(req.notes())
                .status("REQUESTED")
                .build();

        visit = visitRequestRepository.save(visit);
        VisitResponse response = toResponse(visit);

        // Notify Partner via WebSocket
        if (listing.getPartnerOrganization() != null && listing.getPartnerOrganization().getCreatedByUser() != null) {
            Long partnerUserId = listing.getPartnerOrganization().getCreatedByUser().getId();
            sessionRegistry.sendToUser(partnerUserId, Map.of(
                    "type", "EVT_VISIT_REQUESTED",
                    "payload", response
            ));
        }

        return response;
    }

    @Transactional(readOnly = true)
    public List<VisitResponse> getMyVisits(Long renterId) {
        return visitRequestRepository.findByRenterIdOrderByCreatedAtDesc(renterId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<VisitResponse> getPartnerVisits(Long partnerUserId, Pageable pageable) {
        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(partnerUserId);
        if (memberships.isEmpty()) {
            return Page.empty(pageable);
        }
        Long orgId = memberships.get(0).getOrganization().getId();
        return visitRequestRepository.findByPartnerOrganizationIdOrderByCreatedAtDesc(orgId, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public VisitResponse updateVisitStatus(Long visitId, Long partnerUserId, String newStatus) {
        VisitRequest visit = visitRequestRepository.findById(visitId)
                .orElseThrow(() -> new EntityNotFoundException("Visit request not found: " + visitId));

        assertPartnerOwnership(visit, partnerUserId);

        visit.setStatus(normalizeStatus(newStatus));
        visit = visitRequestRepository.save(visit);
        VisitResponse response = toResponse(visit);

        // Notify Renter via WebSocket
        sessionRegistry.sendToUser(visit.getRenter().getId(), Map.of(
                "type", "EVT_VISIT_UPDATED",
                "payload", response
        ));

        return response;
    }

    private void assertPartnerOwnership(VisitRequest visit, Long partnerUserId) {
        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(partnerUserId);
        if (memberships.isEmpty() || visit.getPartnerOrganization() == null) {
            throw new AccessDeniedException("Unauthorized to update this visit request");
        }
        boolean ownsVisit = memberships.stream()
                .anyMatch(m -> visit.getPartnerOrganization().getId().equals(m.getOrganization().getId()));
        if (!ownsVisit) {
            throw new AccessDeniedException("Unauthorized to update this visit request");
        }
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Visit status is required");
        }
        String normalized = status.trim().toUpperCase();
        List<String> allowed = List.of("REQUESTED", "CONFIRMED", "RESCHEDULED", "CANCELLED", "COMPLETED");
        if (!allowed.contains(normalized)) {
            throw new IllegalArgumentException("Invalid visit status: " + status);
        }
        return normalized;
    }

    public VisitResponse toResponse(VisitRequest v) {
        return new VisitResponse(
                v.getId(),
                v.getListing().getId(),
                v.getListing().getTitle(),
                v.getRenter().getId(),
                v.getRenter().getName(),
                v.getRenter().getEmail(),
                v.getPartnerOrganization() != null ? v.getPartnerOrganization().getId() : null,
                v.getPreferredDate(),
                v.getPreferredTimeSlot(),
                v.getNotes(),
                v.getStatus(),
                v.getCreatedAt()
        );
    }
}
