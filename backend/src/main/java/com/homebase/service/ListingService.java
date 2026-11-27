package com.homebase.service;

import com.homebase.dto.ListingDto;
import com.homebase.dto.PartnerListingCreateRequest;
import com.homebase.model.Listing;
import com.homebase.model.PartnerMembership;
import com.homebase.model.PartnerOrganization;
import com.homebase.model.User;
import com.homebase.repository.ListingRepository;
import com.homebase.repository.ListingSpec;
import com.homebase.repository.PartnerMembershipRepository;
import com.homebase.repository.PartnerOrganizationRepository;
import com.homebase.repository.UserRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ListingService {

    private final ListingRepository listingRepository;
    private final UserRepository userRepository;
    private final PartnerMembershipRepository partnerMembershipRepository;
    private final PartnerOrganizationRepository partnerOrganizationRepository;

    public Page<ListingDto> search(
            String neighbourhood,
            Double lat,
            Double lng,
            Double radius,
            String type,
            BigDecimal minPrice,
            BigDecimal maxPrice,
            Integer minBedrooms,
            String roomType,
            Boolean foodIncluded,
            BigDecimal safetyMin,
            String sortBy,
            int page,
            int size) {

        Listing.ListingType listingType = (type != null && !type.isBlank())
                ? Listing.ListingType.valueOf(type.toUpperCase())
                : null;

        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        String sort = normalizeSort(sortBy);
        String normalizedRoomType = normalizeRoomType(roomType);

        if (lat != null && lng != null) {
            Double r = radius != null ? radius : 15.0; // 15km default radius
            String typeStr = listingType != null ? listingType.name() : null;
            Double minP = minPrice != null ? minPrice.doubleValue() : null;
            Double maxP = maxPrice != null ? maxPrice.doubleValue() : null;

            // Sorting is applied inside the native query; pageable must stay unsorted
            return listingRepository.searchWithRadius(lat, lng, r, typeStr, minP, maxP, minBedrooms,
                            normalizedRoomType, foodIncluded, safetyMin, sort, PageRequest.of(safePage, safeSize))
                    .map(this::toDto);
        }

        Specification<Listing> specification = ListingSpec.withFilters(neighbourhood, listingType,
                minPrice, maxPrice, minBedrooms, normalizedRoomType, foodIncluded, safetyMin);

        PageRequest pageable;
        if ("lowest-true-cost".equals(sort)) {
            specification = specification.and(ListingSpec.orderByEstimatedTrueCost());
            pageable = PageRequest.of(safePage, safeSize);
        } else {
            pageable = PageRequest.of(safePage, safeSize, sortFor(sort));
        }

        return listingRepository.findAll(specification, pageable).map(this::toDto);
    }

    private String normalizeSort(String sortBy) {
        if (sortBy == null || sortBy.isBlank()) {
            return "recommended";
        }
        return switch (sortBy.trim().toLowerCase()) {
            case "lowest-rent", "highest-rated", "lowest-true-cost", "closest" -> sortBy.trim().toLowerCase();
            default -> "recommended";
        };
    }

    private Sort sortFor(String sort) {
        return switch (sort) {
            case "lowest-rent" -> Sort.by("price").ascending();
            case "highest-rated" -> Sort.by("safetyScore").descending();
            default -> Sort.by("createdAt").descending();
        };
    }

    /**
     * Normalizes the public filter value into the lowercase room_type token used
     * by the listings table. The "flat" category also covers entire apartments
     * and studios created through the partner flow (see ListingSpec / native query).
     */
    private String normalizeRoomType(String roomType) {
        if (roomType == null || roomType.isBlank() || "all".equalsIgnoreCase(roomType)) {
            return null;
        }
        return roomType.trim().toLowerCase();
    }

    public ListingDto getById(Long id) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));
        if (listing.getPublicationStatus() != null && !"ACTIVE".equalsIgnoreCase(listing.getPublicationStatus())) {
            throw new EntityNotFoundException("Listing not found: " + id);
        }
        return toDto(listing);
    }

    @Transactional
    public ListingDto createPartnerListing(String userEmail, PartnerListingCreateRequest req) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty()) {
            throw new AccessDeniedException("User is not affiliated with any active partner organization");
        }

        PartnerMembership membership = memberships.get(0);
        PartnerOrganization org = membership.getOrganization();

        if (!"APPROVED".equalsIgnoreCase(org.getVerificationStatus())) {
            throw new AccessDeniedException("Partner organization is " + org.getVerificationStatus() + ". Only approved organizations can create listings.");
        }

        if (!membership.getPermissions().contains("CREATE_LISTINGS") && !"OWNER".equalsIgnoreCase(membership.getMemberRole()) && !"ADMIN".equalsIgnoreCase(membership.getMemberRole())) {
            throw new AccessDeniedException("User lacks CREATE_LISTINGS permission in organization");
        }

        Listing listing = Listing.builder()
                .title(req.title())
                .description(req.description())
                .address(req.address())
                .neighbourhood(req.neighbourhood())
                .price(req.price())
                .depositAmount(req.depositAmount() != null ? req.depositAmount() : req.price().multiply(new BigDecimal("2")))
                .bedrooms(req.bedrooms())
                .bathrooms(req.bathrooms() != null ? req.bathrooms() : BigDecimal.ONE)
                .sqft(req.sqft() != null ? req.sqft() : 600)
                .type(req.type() != null ? req.type() : Listing.ListingType.RENTAL)
                .latitude(req.latitude() != null ? req.latitude() : new BigDecimal("12.9716")) // Default Bangalore center if omitted
                .longitude(req.longitude() != null ? req.longitude() : new BigDecimal("77.5946"))
                .source("PARTNER")
                .imageUrl(req.imageUrl() != null && !req.imageUrl().isBlank() ? req.imageUrl() : "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80")
                .electricityAvg(new BigDecimal("1500.00"))
                .foodAvg(new BigDecimal("6000.00"))
                .internetAvg(new BigDecimal("800.00"))
                .safetyScore(new BigDecimal("8.5"))
                .amenities(formatAmenitiesJson(req.amenities()))
                .roomType(req.roomType() != null ? req.roomType() : "ENTIRE_APARTMENT")
                .foodIncluded(req.foodIncluded() != null ? req.foodIncluded() : false)
                .internetIncluded(req.internetIncluded() != null ? req.internetIncluded() : true)
                .partnerOrganization(org)
                .publicationStatus("DRAFT")
                .build();

        listing = listingRepository.save(listing);
        return toDto(listing);
    }

    public Page<ListingDto> getPartnerListings(String userEmail, Pageable pageable) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty()) {
            return Page.empty(pageable);
        }

        Long orgId = memberships.get(0).getOrganization().getId();
        return listingRepository.findByPartnerOrganizationId(orgId, pageable).map(this::toDto);
    }

    @Transactional
    public ListingDto updatePartnerListing(Long id, String userEmail, PartnerListingCreateRequest req) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty()) {
            throw new AccessDeniedException("User not associated with any active partner organization");
        }

        PartnerOrganization org = memberships.get(0).getOrganization();
        if (listing.getPartnerOrganization() == null || !listing.getPartnerOrganization().getId().equals(org.getId())) {
            throw new AccessDeniedException("Cannot edit listing from a different organization");
        }

        if ("IN_REVIEW".equalsIgnoreCase(listing.getPublicationStatus())) {
            throw new IllegalStateException("Listing is currently IN_REVIEW. Withdraw it before editing.");
        }

        listing.setTitle(req.title());
        listing.setDescription(req.description());
        listing.setAddress(req.address());
        listing.setNeighbourhood(req.neighbourhood());
        listing.setPrice(req.price());
        if (req.depositAmount() != null) listing.setDepositAmount(req.depositAmount());
        listing.setBedrooms(req.bedrooms());
        if (req.bathrooms() != null) listing.setBathrooms(req.bathrooms());
        if (req.sqft() != null) listing.setSqft(req.sqft());
        if (req.type() != null) listing.setType(req.type());
        if (req.latitude() != null) listing.setLatitude(req.latitude());
        if (req.longitude() != null) listing.setLongitude(req.longitude());
        if (req.imageUrl() != null && !req.imageUrl().isBlank()) listing.setImageUrl(req.imageUrl());
        if (req.roomType() != null) listing.setRoomType(req.roomType());
        if (req.foodIncluded() != null) listing.setFoodIncluded(req.foodIncluded());
        if (req.internetIncluded() != null) listing.setInternetIncluded(req.internetIncluded());
        if (req.amenities() != null) listing.setAmenities(formatAmenitiesJson(req.amenities()));

        // If it was rejected, editing it moves it back to draft so partner can resubmit
        if ("REJECTED".equalsIgnoreCase(listing.getPublicationStatus())) {
            listing.setPublicationStatus("DRAFT");
            listing.setRejectionReason(null);
        }

        listing = listingRepository.save(listing);
        return toDto(listing);
    }

    @Transactional
    public ListingDto submitForReview(Long id, String userEmail) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty() || listing.getPartnerOrganization() == null ||
                !listing.getPartnerOrganization().getId().equals(memberships.get(0).getOrganization().getId())) {
            throw new AccessDeniedException("Unauthorized to submit this listing");
        }

        if (!"DRAFT".equalsIgnoreCase(listing.getPublicationStatus()) && !"REJECTED".equalsIgnoreCase(listing.getPublicationStatus())) {
            throw new IllegalStateException("Listing must be in DRAFT or REJECTED status to submit for review. Current: " + listing.getPublicationStatus());
        }

        listing.setPublicationStatus("IN_REVIEW");
        listing.setSubmittedAt(OffsetDateTime.now());
        listing.setRejectionReason(null);

        listing = listingRepository.save(listing);
        return toDto(listing);
    }

    @Transactional
    public ListingDto withdrawListing(Long id, String userEmail) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty() || listing.getPartnerOrganization() == null ||
                !listing.getPartnerOrganization().getId().equals(memberships.get(0).getOrganization().getId())) {
            throw new AccessDeniedException("Unauthorized to withdraw this listing");
        }

        listing.setPublicationStatus("DRAFT");
        listing = listingRepository.save(listing);
        return toDto(listing);
    }

    @Transactional
    public void deletePartnerListing(Long id, String userEmail) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));

        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty() || listing.getPartnerOrganization() == null ||
                !listing.getPartnerOrganization().getId().equals(memberships.get(0).getOrganization().getId())) {
            throw new AccessDeniedException("Unauthorized to delete this listing");
        }

        if (!"DRAFT".equalsIgnoreCase(listing.getPublicationStatus()) && !"REJECTED".equalsIgnoreCase(listing.getPublicationStatus())) {
            throw new IllegalStateException("Only DRAFT or REJECTED listings can be deleted");
        }

        listingRepository.delete(listing);
    }

    public Page<ListingDto> getReviewQueue(Pageable pageable) {
        return listingRepository.findByPublicationStatusOrderBySubmittedAtDesc("IN_REVIEW", pageable)
                .map(this::toDto);
    }

    @Transactional
    public ListingDto approveListing(Long id, String reviewerEmail) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));

        if (!"IN_REVIEW".equalsIgnoreCase(listing.getPublicationStatus())) {
            throw new IllegalStateException("Only IN_REVIEW listings can be approved. Current status: " + listing.getPublicationStatus());
        }

        listing.setPublicationStatus("ACTIVE");
        listing.setRejectionReason(null);
        listing = listingRepository.save(listing);
        return toDto(listing);
    }

    @Transactional
    public ListingDto rejectListing(Long id, String reviewerEmail, String reason) {
        Listing listing = listingRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Listing not found: " + id));

        if (!"IN_REVIEW".equalsIgnoreCase(listing.getPublicationStatus())) {
            throw new IllegalStateException("Only IN_REVIEW listings can be rejected. Current status: " + listing.getPublicationStatus());
        }

        listing.setPublicationStatus("REJECTED");
        listing.setRejectionReason(reason != null && !reason.isBlank() ? reason : "Does not meet listing guidelines");
        listing = listingRepository.save(listing);
        return toDto(listing);
    }

    private String formatAmenitiesJson(String raw) {
        if (raw == null || raw.isBlank()) {
            return "[]";
        }
        raw = raw.trim();
        if (raw.startsWith("[") && raw.endsWith("]")) {
            return raw;
        }
        String[] items = raw.split(",");
        StringBuilder sb = new StringBuilder("[");
        for (String item : items) {
            String clean = item.trim().replace("\"", "");
            if (!clean.isEmpty()) {
                if (sb.length() > 1) sb.append(",");
                sb.append("\"").append(clean).append("\"");
            }
        }
        sb.append("]");
        return sb.toString();
    }

    public ListingDto toDto(Listing l) {
        return new ListingDto(
                l.getId(),
                l.getTitle(),
                l.getDescription(),
                l.getAddress(),
                l.getNeighbourhood(),
                l.getPrice(),
                l.getBedrooms(),
                l.getBathrooms(),
                l.getSqft(),
                l.getType(),
                l.getLatitude(),
                l.getLongitude(),
                l.getSource(),
                l.getImageUrl(),
                l.getElectricityAvg(),
                l.getFoodAvg(),
                l.getInternetAvg(),
                l.getSafetyScore(),
                l.getAmenities(),
                l.getRoomType(),
                l.getFoodIncluded(),
                l.getInternetIncluded(),
                l.getCreatedAt(),
                null, // fairness
                l.getPublicationStatus(),
                l.getRejectionReason(),
                l.getDepositAmount(),
                l.getPartnerOrganization() != null ? l.getPartnerOrganization().getId() : null,
                l.getPartnerOrganization() != null ? l.getPartnerOrganization().getName() : null
        );
    }
}
