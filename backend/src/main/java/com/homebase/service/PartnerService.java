package com.homebase.service;

import com.homebase.dto.PartnerOrgRegisterRequest;
import com.homebase.dto.PartnerOrgResponse;
import com.homebase.model.PartnerMembership;
import com.homebase.model.PartnerOrganization;
import com.homebase.model.User;
import com.homebase.repository.PartnerMembershipRepository;
import com.homebase.repository.PartnerOrganizationRepository;
import com.homebase.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class PartnerService {

    private static final String ENCRYPTED_PREFIX = "ENC:";

    private final PartnerOrganizationRepository partnerOrgRepository;
    private final PartnerMembershipRepository partnerMembershipRepository;
    private final UserRepository userRepository;
    private final TextEncryptor gstPanEncryptor;

    @Transactional
    public PartnerOrgResponse registerOrganization(String userEmail, PartnerOrgRegisterRequest req) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        // Check if user already owns an organization
        if (partnerOrgRepository.findByCreatedByUserId(user.getId()).isPresent()) {
            throw new IllegalArgumentException("User has already registered a partner organization");
        }

        String rawGstPan = req.gstPan() != null ? req.gstPan().trim() : "";
        String masked = maskGstPan(rawGstPan);

        PartnerOrganization org = PartnerOrganization.builder()
                .name(req.name())
                .businessType(req.businessType())
                .gstPanEncrypted(encryptGstPan(rawGstPan))
                .operatingCities(req.operatingCities())
                .contactPhone(req.contactPhone())
                .contactEmail(req.contactEmail() != null && !req.contactEmail().isBlank() ? req.contactEmail() : user.getEmail())
                .verificationStatus("PENDING_APPROVAL")
                .createdByUser(user)
                .build();

        org = partnerOrgRepository.save(org);

        PartnerMembership membership = PartnerMembership.builder()
                .organization(org)
                .user(user)
                .memberRole("OWNER")
                .permissions("CREATE_LISTINGS,EDIT_LISTINGS,VIEW_FINANCES,MANAGE_MEMBERS")
                .isActive(true)
                .build();

        partnerMembershipRepository.save(membership);

        // Add partner role to user roles
        user.getRoles().add("ROLE_PROPERTY_PARTNER");
        userRepository.save(user);

        return mapToResponse(org, "OWNER", masked);
    }

    @Transactional(readOnly = true)
    public PartnerOrgResponse getOrganizationStatus(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + userEmail));

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        if (memberships.isEmpty()) {
            return null;
        }

        PartnerMembership primary = memberships.get(0);
        PartnerOrganization org = primary.getOrganization();
        return mapToResponse(org, primary.getMemberRole(), maskGstPan(decryptGstPan(org.getGstPanEncrypted())));
    }

    @Transactional(readOnly = true)
    public List<PartnerOrgResponse> getPendingOrganizations() {
        return partnerOrgRepository.findByVerificationStatusOrderByCreatedAtDesc("PENDING_APPROVAL")
                .stream()
                .map(org -> mapToResponse(org, "OWNER", maskGstPan(decryptGstPan(org.getGstPanEncrypted()))))
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PartnerOrgResponse> getAllOrganizations() {
        return partnerOrgRepository.findAll()
                .stream()
                .map(org -> mapToResponse(org, "OWNER", maskGstPan(decryptGstPan(org.getGstPanEncrypted()))))
                .collect(Collectors.toList());
    }

    @Transactional
    public PartnerOrgResponse updateOrganizationStatus(Long orgId, String adminEmail, String status, String notes) {
        PartnerOrganization org = partnerOrgRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Partner organization not found: " + orgId));

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Admin not found: " + adminEmail));

        org.setVerificationStatus(status.toUpperCase());
        if (notes != null && !notes.isBlank()) {
            org.setAdminNotes(notes);
        }
        org.setReviewedBy(admin);
        org.setReviewedAt(OffsetDateTime.now());
        partnerOrgRepository.save(org);

        boolean active = "APPROVED".equalsIgnoreCase(status);
        List<PartnerMembership> memberships = partnerMembershipRepository.findByOrganizationId(orgId);
        for (PartnerMembership m : memberships) {
            m.setIsActive(active);
            partnerMembershipRepository.save(m);
        }

        return mapToResponse(org, "OWNER", maskGstPan(decryptGstPan(org.getGstPanEncrypted())));
    }

    @Transactional
    public PartnerOrgResponse reviewOrganization(Long orgId, String adminEmail, boolean approve, String notes) {
        PartnerOrganization org = partnerOrgRepository.findById(orgId)
                .orElseThrow(() -> new IllegalArgumentException("Partner organization not found: " + orgId));

        User admin = userRepository.findByEmail(adminEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Admin not found: " + adminEmail));

        org.setVerificationStatus(approve ? "APPROVED" : "REJECTED");
        org.setAdminNotes(notes);
        org.setReviewedBy(admin);
        org.setReviewedAt(OffsetDateTime.now());

        partnerOrgRepository.save(org);

        return mapToResponse(org, "OWNER", maskGstPan(decryptGstPan(org.getGstPanEncrypted())));
    }

    private String encryptGstPan(String raw) {
        if (raw == null || raw.isBlank()) return raw;
        return ENCRYPTED_PREFIX + gstPanEncryptor.encrypt(raw);
    }

    private String decryptGstPan(String stored) {
        if (stored == null || stored.isBlank()) return stored;
        // Tolerate rows written before encryption was introduced
        if (!stored.startsWith(ENCRYPTED_PREFIX)) return stored;
        try {
            return gstPanEncryptor.decrypt(stored.substring(ENCRYPTED_PREFIX.length()));
        } catch (Exception ex) {
            return null;
        }
    }

    private String maskGstPan(String val) {
        if (val == null || val.isBlank()) return "NOT_PROVIDED";
        if (val.length() <= 4) return "****" + val;
        return "XXXXXX" + val.substring(val.length() - 4);
    }

    private PartnerOrgResponse mapToResponse(PartnerOrganization org, String memberRole, String maskedGst) {
        return new PartnerOrgResponse(
                org.getId(),
                org.getName(),
                org.getBusinessType(),
                maskedGst,
                org.getOperatingCities(),
                org.getContactPhone(),
                org.getContactEmail(),
                org.getVerificationStatus(),
                org.getAdminNotes(),
                org.getCreatedAt(),
                memberRole
        );
    }
}
