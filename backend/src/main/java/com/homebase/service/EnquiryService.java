package com.homebase.service;

import com.homebase.dto.EnquiryCreateRequest;
import com.homebase.dto.EnquiryResponse;
import com.homebase.model.Enquiry;
import com.homebase.model.Listing;
import com.homebase.model.PartnerMembership;
import com.homebase.model.User;
import com.homebase.repository.EnquiryRepository;
import com.homebase.repository.ListingRepository;
import com.homebase.repository.PartnerMembershipRepository;
import com.homebase.repository.UserRepository;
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
public class EnquiryService {

    private final EnquiryRepository enquiryRepository;
    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final PartnerMembershipRepository partnerMembershipRepository;
    private final RentWiseWebSocketSessionRegistry sessionRegistry;

    @Transactional
    public EnquiryResponse createEnquiry(Long renterId, EnquiryCreateRequest req) {
        User renter = userRepository.findById(renterId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + renterId));

        Listing listing = listingRepository.findById(req.listingId())
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + req.listingId()));

        Enquiry enquiry = Enquiry.builder()
                .listing(listing)
                .renter(renter)
                .partnerOrganization(listing.getPartnerOrganization())
                .moveInDate(req.moveInDate())
                .message(req.message())
                .status("PENDING")
                .build();

        enquiry = enquiryRepository.save(enquiry);
        EnquiryResponse response = toResponse(enquiry);

        // Notify Partner via WebSocket
        if (listing.getPartnerOrganization() != null && listing.getPartnerOrganization().getCreatedByUser() != null) {
            Long partnerUserId = listing.getPartnerOrganization().getCreatedByUser().getId();
            sessionRegistry.sendToUser(partnerUserId, Map.of(
                    "type", "EVT_ENQUIRY_CREATED",
                    "payload", response
            ));
        }

        return response;
    }

    @Transactional(readOnly = true)
    public List<EnquiryResponse> getMyEnquiries(Long renterId) {
        return enquiryRepository.findByRenterIdOrderByCreatedAtDesc(renterId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public Page<EnquiryResponse> getPartnerEnquiries(Long partnerUserId, Pageable pageable) {
        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(partnerUserId);
        if (memberships.isEmpty()) {
            return Page.empty(pageable);
        }
        Long orgId = memberships.get(0).getOrganization().getId();
        return enquiryRepository.findByPartnerOrganizationIdOrderByCreatedAtDesc(orgId, pageable)
                .map(this::toResponse);
    }

    @Transactional
    public EnquiryResponse updateStatus(Long enquiryId, Long partnerUserId, String newStatus) {
        Enquiry enquiry = enquiryRepository.findById(enquiryId)
                .orElseThrow(() -> new EntityNotFoundException("Enquiry not found: " + enquiryId));

        assertPartnerOwnership(enquiry, partnerUserId);

        String normalized = normalizeStatus(newStatus);
        enquiry.setStatus(normalized);
        enquiry = enquiryRepository.save(enquiry);
        EnquiryResponse response = toResponse(enquiry);

        // Notify Renter via WebSocket
        sessionRegistry.sendToUser(enquiry.getRenter().getId(), Map.of(
                "type", "EVT_ENQUIRY_UPDATED",
                "payload", response
        ));

        return response;
    }

    private void assertPartnerOwnership(Enquiry enquiry, Long partnerUserId) {
        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(partnerUserId);
        if (memberships.isEmpty() || enquiry.getPartnerOrganization() == null) {
            throw new AccessDeniedException("Unauthorized to update this enquiry");
        }
        boolean ownsEnquiry = memberships.stream()
                .anyMatch(m -> enquiry.getPartnerOrganization().getId().equals(m.getOrganization().getId()));
        if (!ownsEnquiry) {
            throw new AccessDeniedException("Unauthorized to update this enquiry");
        }
    }

    private String normalizeStatus(String status) {
        if (status == null || status.isBlank()) {
            throw new IllegalArgumentException("Enquiry status is required");
        }
        String normalized = status.trim().toUpperCase();
        if (!"PENDING".equals(normalized) && !"RESPONDED".equals(normalized) && !"CLOSED".equals(normalized)) {
            throw new IllegalArgumentException("Invalid enquiry status: " + status);
        }
        return normalized;
    }

    public EnquiryResponse toResponse(Enquiry e) {
        return new EnquiryResponse(
                e.getId(),
                e.getListing().getId(),
                e.getListing().getTitle(),
                e.getRenter().getId(),
                e.getRenter().getName(),
                e.getRenter().getEmail(),
                e.getPartnerOrganization() != null ? e.getPartnerOrganization().getId() : null,
                e.getMoveInDate(),
                e.getMessage(),
                e.getStatus(),
                e.getCreatedAt()
        );
    }
}
