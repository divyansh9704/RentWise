package com.homebase.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.homebase.dto.*;
import com.homebase.model.AuditLog;
import com.homebase.model.EvaluationRun;
import com.homebase.model.PartnerMembership;
import com.homebase.model.User;
import com.homebase.repository.*;
import com.homebase.service.*;
import com.homebase.websocket.RentWiseWebSocketSessionRegistry;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
@PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'PROPERTY_VERIFIER', 'OPERATIONS')")
@Tag(name = "Admin", description = "Platform Administration, Moderation and Governance")
public class AdminController {

    private final PartnerService partnerService;
    private final ListingService listingService;
    private final UserRepository userRepository;
    private final PartnerMembershipRepository partnerMembershipRepository;
    private final PartnerOrganizationRepository partnerOrganizationRepository;
    private final ListingRepository listingRepository;
    private final SupportTicketRepository supportTicketRepository;
    private final SupportTicketService supportTicketService;
    private final TicketEscalationRepository ticketEscalationRepository;
    private final EnquiryService enquiryService;
    private final VisitService visitService;
    private final AuditLogService auditLogService;
    private final EvaluationRunRepository evaluationRunRepository;
    private final PasswordEncoder passwordEncoder;
    private final RentWiseWebSocketSessionRegistry sessionRegistry;
    private final ObjectMapper objectMapper;

    // ==========================================
    // PARTNER MANAGEMENT
    // ==========================================

    @GetMapping("/partners/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Get list of partner organizations pending administrative approval")
    public ResponseEntity<List<PartnerOrgResponse>> getPendingPartners() {
        return ResponseEntity.ok(partnerService.getPendingOrganizations());
    }

    @GetMapping("/partners")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Get all partner organizations")
    public ResponseEntity<List<PartnerOrgResponse>> getAllPartners() {
        return ResponseEntity.ok(partnerService.getAllOrganizations());
    }

    @PostMapping("/partners/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Approve a partner organization application")
    public ResponseEntity<PartnerOrgResponse> approvePartner(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @RequestBody(required = false) AdminReviewRequest reviewRequest) {
        String notes = reviewRequest != null ? reviewRequest.adminNotes() : "Approved by administrator";
        PartnerOrgResponse response = partnerService.reviewOrganization(id, adminUser.getUsername(), true, notes);
        auditLogService.logAction(null, adminUser.getUsername(), "PARTNER_APPROVE", "PARTNER_ORGANIZATION", String.valueOf(id), Map.of("notes", notes), null);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/partners/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Reject a partner organization application with feedback notes")
    public ResponseEntity<PartnerOrgResponse> rejectPartner(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @RequestBody(required = false) AdminReviewRequest reviewRequest) {
        String notes = reviewRequest != null && reviewRequest.adminNotes() != null
                ? reviewRequest.adminNotes()
                : "Application rejected. Incomplete verification information.";
        PartnerOrgResponse response = partnerService.reviewOrganization(id, adminUser.getUsername(), false, notes);
        auditLogService.logAction(null, adminUser.getUsername(), "PARTNER_REJECT", "PARTNER_ORGANIZATION", String.valueOf(id), Map.of("notes", notes), null);
        return ResponseEntity.ok(response);
    }

    @PutMapping("/partners/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Update partner organization status (e.g. APPROVED, SUSPENDED, REJECTED)")
    public ResponseEntity<PartnerOrgResponse> updatePartnerStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @Valid @RequestBody PartnerStatusUpdateRequest req) {
        PartnerOrgResponse res = partnerService.updateOrganizationStatus(id, adminUser.getUsername(), req.status(), req.adminNotes());
        auditLogService.logAction(null, adminUser.getUsername(), "PARTNER_STATUS_UPDATE", "PARTNER_ORGANIZATION", String.valueOf(id), Map.of("newStatus", req.status(), "notes", req.adminNotes() != null ? req.adminNotes() : ""), null);
        return ResponseEntity.ok(res);
    }

    // ==========================================
    // PROPERTY MODERATION
    // ==========================================

    @GetMapping("/listings/review-queue")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'PROPERTY_VERIFIER')")
    @Operation(summary = "Get queue of listings submitted by partners awaiting verification")
    public ResponseEntity<Page<ListingDto>> getListingReviewQueue(
            @PageableDefault(size = 20, sort = "submittedAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(listingService.getReviewQueue(pageable));
    }

    @PostMapping("/listings/{id}/approve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'PROPERTY_VERIFIER')")
    @Operation(summary = "Approve a submitted listing, publishing it to public active listings")
    public ResponseEntity<ListingDto> approveListing(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails reviewer) {
        ListingDto listing = listingService.approveListing(id, reviewer.getUsername());
        auditLogService.logAction(null, reviewer.getUsername(), "LISTING_APPROVE", "LISTING", String.valueOf(id), Map.of("title", listing.title()), null);
        return ResponseEntity.ok(listing);
    }

    @PostMapping("/listings/{id}/reject")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'PROPERTY_VERIFIER')")
    @Operation(summary = "Reject a submitted listing with feedback reason")
    public ResponseEntity<ListingDto> rejectListing(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails reviewer,
            @RequestBody(required = false) AdminReviewRequest reviewRequest) {
        String reason = reviewRequest != null ? reviewRequest.adminNotes() : "Listing rejected by moderation";
        ListingDto listing = listingService.rejectListing(id, reviewer.getUsername(), reason);
        auditLogService.logAction(null, reviewer.getUsername(), "LISTING_REJECT", "LISTING", String.valueOf(id), Map.of("reason", reason), null);
        return ResponseEntity.ok(listing);
    }

    // ==========================================
    // USER & EMPLOYEE GOVERNANCE
    // ==========================================

    @GetMapping("/users")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all registered users across the platform with roles and active status")
    public ResponseEntity<List<UserManagementDto>> getUsers() {
        List<User> users = userRepository.findAll();
        List<PartnerMembership> allMemberships = partnerMembershipRepository.findAll();
        Map<Long, PartnerMembership> membershipByUser = allMemberships.stream()
                .filter(m -> Boolean.TRUE.equals(m.getIsActive()) && m.getUser() != null)
                .collect(Collectors.toMap(m -> m.getUser().getId(), m -> m, (m1, m2) -> m1));

        List<UserManagementDto> dtoList = users.stream().map(u -> {
            PartnerMembership m = membershipByUser.get(u.getId());
            Long partnerOrgId = (m != null && m.getOrganization() != null) ? m.getOrganization().getId() : null;
            String partnerOrgName = (m != null && m.getOrganization() != null) ? m.getOrganization().getName() : null;
            return new UserManagementDto(
                    u.getId(),
                    u.getName(),
                    u.getEmail(),
                    null,
                    u.getIsActive() != null ? u.getIsActive() : true,
                    u.getRoles(),
                    partnerOrgId,
                    partnerOrgName,
                    u.getCreatedAt() != null ? u.getCreatedAt().toInstant() : null
            );
        }).collect(Collectors.toList());
        return ResponseEntity.ok(dtoList);
    }

    @PostMapping("/employees/provision")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Transactional
    @Operation(summary = "Provision a new platform employee account with assigned operational roles")
    public ResponseEntity<UserManagementDto> provisionEmployee(
            @AuthenticationPrincipal UserDetails adminUser,
            @Valid @RequestBody EmployeeProvisionRequest req) {
        if (userRepository.existsByEmail(req.email())) {
            throw new IllegalArgumentException("User with this email already exists: " + req.email());
        }

        User currentAdmin = userRepository.findByEmail(adminUser.getUsername())
                .orElseThrow(() -> new EntityNotFoundException("Admin not found"));

        boolean isSuperAdmin = currentAdmin.getRoles().contains("ROLE_SUPER_ADMIN");

        for (String r : req.roles()) {
            if ("ROLE_SUPER_ADMIN".equals(r) && !isSuperAdmin) {
                throw new AccessDeniedException("Only Super Admins can grant ROLE_SUPER_ADMIN");
            }
        }

        Set<String> roles = new HashSet<>(req.roles());
        String primaryRole = roles.iterator().next();

        User employee = User.builder()
                .name(req.name())
                .email(req.email())
                .passwordHash(passwordEncoder.encode(req.password()))
                .role(primaryRole)
                .roles(roles)
                .isActive(true)
                .build();

        employee = userRepository.save(employee);

        auditLogService.logAction(
                null,
                adminUser.getUsername(),
                "EMPLOYEE_PROVISION",
                "USER",
                String.valueOf(employee.getId()),
                Map.of("name", req.name(), "email", req.email(), "assignedRoles", roles),
                null
        );

        return ResponseEntity.status(HttpStatus.CREATED).body(new UserManagementDto(
                employee.getId(),
                employee.getName(),
                employee.getEmail(),
                null,
                employee.getIsActive(),
                employee.getRoles(),
                null,
                null,
                employee.getCreatedAt() != null ? employee.getCreatedAt().toInstant() : Instant.now()
        ));
    }

    @PutMapping("/users/{id}/roles")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Transactional
    @Operation(summary = "Update and provision roles for a user/employee with security validation")
    public ResponseEntity<UserManagementDto> updateUserRoles(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @Valid @RequestBody UserRoleUpdateRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));

        User currentAdmin = userRepository.findByEmail(adminUser.getUsername())
                .orElseThrow(() -> new EntityNotFoundException("Admin not found"));

        // Rule: Prevent unauthorized self-promotion or self-modification
        if (user.getId().equals(currentAdmin.getId())) {
            throw new AccessDeniedException("Administrators cannot modify their own roles directly to prevent lockout or unauthorized self-promotion.");
        }

        boolean isSuperAdmin = currentAdmin.getRoles().contains("ROLE_SUPER_ADMIN");

        // Prevent assigning or revoking ROLE_SUPER_ADMIN unless caller is SUPER_ADMIN
        boolean targetHadSuperAdmin = user.getRoles().contains("ROLE_SUPER_ADMIN");
        boolean targetWillHaveSuperAdmin = req.roles().contains("ROLE_SUPER_ADMIN");
        if ((targetHadSuperAdmin != targetWillHaveSuperAdmin || targetWillHaveSuperAdmin) && !isSuperAdmin) {
            throw new AccessDeniedException("Only Super Administrators can assign or revoke the ROLE_SUPER_ADMIN authority.");
        }

        Set<String> previousRoles = new HashSet<>(user.getRoles());
        user.getRoles().clear();
        user.getRoles().addAll(req.roles());
        user.setRole(req.roles().stream().findFirst().orElse("ROLE_RENTER"));
        user.setRolesInvalidatedBefore(OffsetDateTime.now());
        userRepository.save(user);

        auditLogService.logAction(
                null,
                adminUser.getUsername(),
                "USER_ROLE_PROVISION",
                "USER",
                String.valueOf(id),
                Map.of("userEmail", user.getEmail(), "previousRoles", previousRoles, "newRoles", req.roles()),
                null
        );

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        Long partnerOrgId = memberships.isEmpty() ? null : memberships.get(0).getOrganization().getId();
        String partnerOrgName = memberships.isEmpty() ? null : memberships.get(0).getOrganization().getName();

        return ResponseEntity.ok(new UserManagementDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                null,
                user.getIsActive(),
                user.getRoles(),
                partnerOrgId,
                partnerOrgName,
                user.getCreatedAt() != null ? user.getCreatedAt().toInstant() : null
        ));
    }

    @PutMapping("/users/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Transactional
    @Operation(summary = "Suspend or reactivate a user/employee account")
    public ResponseEntity<UserManagementDto> updateUserStatus(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @Valid @RequestBody UserStatusUpdateRequest req) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));

        User currentAdmin = userRepository.findByEmail(adminUser.getUsername()).orElseThrow();
        if (user.getId().equals(currentAdmin.getId())) {
            throw new AccessDeniedException("Administrators cannot suspend their own account.");
        }

        boolean prevStatus = user.getIsActive() != null ? user.getIsActive() : true;
        user.setIsActive(req.isActive());
        if (!req.isActive()) {
            user.setRolesInvalidatedBefore(OffsetDateTime.now());
        }
        userRepository.save(user);

        auditLogService.logAction(
                null,
                adminUser.getUsername(),
                req.isActive() ? "USER_REACTIVATE" : "USER_SUSPEND",
                "USER",
                String.valueOf(id),
                Map.of("userEmail", user.getEmail(), "previousActive", prevStatus, "newActive", req.isActive(), "reason", req.reason() != null ? req.reason() : ""),
                null
        );

        List<PartnerMembership> memberships = partnerMembershipRepository.findByUserIdAndIsActiveTrue(user.getId());
        Long partnerOrgId = memberships.isEmpty() ? null : memberships.get(0).getOrganization().getId();
        String partnerOrgName = memberships.isEmpty() ? null : memberships.get(0).getOrganization().getName();

        return ResponseEntity.ok(new UserManagementDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                null,
                user.getIsActive(),
                user.getRoles(),
                partnerOrgId,
                partnerOrgName,
                user.getCreatedAt() != null ? user.getCreatedAt().toInstant() : null
        ));
    }

    @GetMapping("/users/{id}/activity")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Get user account activity history (enquiries, visits, support tickets)")
    public ResponseEntity<RenterActivityDto> getUserActivity(@PathVariable Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + id));

        var enquiries = enquiryService.getMyEnquiries(id);
        var visits = visitService.getMyVisits(id);
        var tickets = supportTicketService.getRenterTickets(id);

        Page<AuditLog> auditLogs = auditLogService.getLogs(Pageable.unpaged());
        List<AuditLog> userLogs = auditLogs.getContent().stream()
                .filter(l -> (l.getEntityId() != null && l.getEntityId().equals(String.valueOf(id)))
                        || (l.getActorEmail() != null && l.getActorEmail().equalsIgnoreCase(user.getEmail())))
                .collect(Collectors.toList());

        return ResponseEntity.ok(new RenterActivityDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                enquiries,
                visits,
                tickets,
                userLogs
        ));
    }

    // ==========================================
    // SUPPORT OVERSIGHT & ESCALATIONS
    // ==========================================

    @GetMapping("/support/overview")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'SUPPORT_SUPERVISOR', 'OPERATIONS')")
    @Operation(summary = "Get platform customer support desk operational overview")
    public ResponseEntity<Map<String, Object>> getSupportOverview() {
        var unassigned = supportTicketService.getUnassignedQueue();
        var escalations = ticketEscalationRepository.findByStatusOrderByCreatedAtDesc("PENDING");
        var allActiveTickets = supportTicketRepository.findAll().stream()
                .filter(t -> !"RESOLVED".equals(t.getStatus()))
                .map(supportTicketService::toDto)
                .collect(Collectors.toList());

        Collection<Long> connectedUserIds = sessionRegistry.getConnectedUserIds();
        List<UserManagementDto> onlineStaff = userRepository.findAllById(connectedUserIds).stream()
                .filter(u -> u.getRoles().stream().anyMatch(r -> r.startsWith("ROLE_SUPPORT") || r.equals("ROLE_ADMIN") || r.equals("ROLE_SUPER_ADMIN")))
                .map(u -> new UserManagementDto(
                        u.getId(), u.getName(), u.getEmail(), null, u.getIsActive(), u.getRoles(), null, null, null
                ))
                .collect(Collectors.toList());

        Map<Long, Long> agentWorkload = new HashMap<>();
        for (var t : allActiveTickets) {
            if (t.assignedAgentId() != null) {
                agentWorkload.merge(t.assignedAgentId(), 1L, Long::sum);
            }
        }

        Map<String, Object> overview = new LinkedHashMap<>();
        overview.put("waitingCount", unassigned.size());
        overview.put("unassignedTickets", unassigned);
        overview.put("activeTicketsCount", allActiveTickets.size());
        overview.put("activeTickets", allActiveTickets);
        overview.put("pendingEscalationsCount", escalations.size());
        overview.put("pendingEscalations", escalations.stream().map(supportTicketService::toEscalationDto).collect(Collectors.toList()));
        overview.put("onlineStaffCount", onlineStaff.size());
        overview.put("onlineStaff", onlineStaff);
        overview.put("agentWorkload", agentWorkload);

        return ResponseEntity.ok(overview);
    }

    @PostMapping("/support/tickets/{id}/reassign")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'SUPPORT_SUPERVISOR')")
    @Operation(summary = "Reassign an open support ticket to a specific agent")
    public ResponseEntity<SupportTicketDto> reassignSupportTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @RequestBody Map<String, Long> body) {
        Long newAgentId = body.get("newAgentId");
        if (newAgentId == null) {
            throw new IllegalArgumentException("newAgentId is required");
        }
        User admin = userRepository.findByEmail(adminUser.getUsername()).orElseThrow();
        SupportTicketDto dto = supportTicketService.reassignTicket(id, admin.getId(), newAgentId);
        auditLogService.logAction(null, adminUser.getUsername(), "TICKET_REASSIGN", "SUPPORT_TICKET", String.valueOf(id), Map.of("newAgentId", newAgentId), null);
        return ResponseEntity.ok(dto);
    }

    // ==========================================
    // AUDIT LOGS & PLATFORM METRICS
    // ==========================================

    @GetMapping("/audit-logs")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get immutable system audit logs")
    public ResponseEntity<Page<AuditLog>> getAuditLogs(
            @PageableDefault(size = 30, sort = "createdAt", direction = Sort.Direction.DESC) Pageable pageable) {
        return ResponseEntity.ok(auditLogService.getLogs(pageable));
    }

    @GetMapping("/analytics/kpis")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Get platform-wide operational KPIs and metrics")
    public ResponseEntity<Map<String, Object>> getPlatformKpis() {
        long totalListings = listingRepository.count();
        long activeListings = listingRepository.countByPublicationStatusOrPublicationStatusIsNull("ACTIVE");
        long inReviewListings = listingRepository.countByPublicationStatus("IN_REVIEW");
        long draftListings = listingRepository.countByPublicationStatus("DRAFT");

        long totalPartners = partnerOrganizationRepository.count();
        long verifiedPartners = partnerOrganizationRepository.countByVerificationStatus("APPROVED");
        long pendingPartners = partnerOrganizationRepository.countByVerificationStatus("PENDING_APPROVAL");

        long waitingTickets = supportTicketRepository.countByStatus("WAITING_FOR_AGENT");
        long inProgressTickets = supportTicketRepository.countByStatus("IN_PROGRESS");
        long resolvedTickets = supportTicketRepository.countByStatus("RESOLVED");

        long totalUsers = userRepository.count();

        Map<String, Object> kpis = new LinkedHashMap<>();
        kpis.put("totalListings", totalListings);
        kpis.put("activeListings", activeListings);
        kpis.put("inReviewListings", inReviewListings);
        kpis.put("draftListings", draftListings);
        kpis.put("totalPartners", totalPartners);
        kpis.put("verifiedPartners", verifiedPartners);
        kpis.put("pendingPartners", pendingPartners);
        kpis.put("waitingTickets", waitingTickets);
        kpis.put("inProgressTickets", inProgressTickets);
        kpis.put("resolvedTickets", resolvedTickets);
        kpis.put("totalUsers", totalUsers);

        return ResponseEntity.ok(kpis);
    }

    @PostMapping("/evaluation/runs")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Save an evaluation benchmark experiment run for research report")
    public ResponseEntity<EvaluationRunDto> saveEvaluationRun(
            @AuthenticationPrincipal UserDetails adminUser,
            @RequestBody Map<String, Object> payload) {
        String runName = (String) payload.getOrDefault("runName", "Evaluation Run");
        String algoA = (String) payload.getOrDefault("algorithmA", "MCDA_BASELINE");
        String algoB = (String) payload.getOrDefault("algorithmB", "PARETO_TOPSIS");
        int sampleSize = ((Number) payload.getOrDefault("sampleSize", 100)).intValue();
        int seed = ((Number) payload.getOrDefault("seed", 42)).intValue();

        String metricsJson = "{}";
        try {
            if (payload.containsKey("metrics")) {
                metricsJson = objectMapper.writeValueAsString(payload.get("metrics"));
            }
        } catch (Exception ignored) {}

        Long adminId = userRepository.findByEmail(adminUser.getUsername())
                .map(User::getId)
                .orElse(null);

        EvaluationRun run = EvaluationRun.builder()
                .runName(runName)
                .algorithmA(algoA)
                .algorithmB(algoB)
                .sampleSize(sampleSize)
                .seed(seed)
                .metrics(metricsJson)
                .createdBy(adminId)
                .build();

        EvaluationRun saved = evaluationRunRepository.save(run);
        return ResponseEntity.status(HttpStatus.CREATED).body(new EvaluationRunDto(
                saved.getId(),
                saved.getRunName(),
                saved.getAlgorithmA(),
                saved.getAlgorithmB(),
                saved.getSampleSize(),
                saved.getSeed(),
                saved.getMetrics(),
                saved.getCreatedBy(),
                saved.getCreatedAt()
        ));
    }

    @GetMapping("/evaluation/runs")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get history of evaluation benchmark runs")
    public ResponseEntity<List<EvaluationRunDto>> getEvaluationRuns() {
        List<EvaluationRun> runs = evaluationRunRepository.findAllByOrderByCreatedAtDesc();
        List<EvaluationRunDto> dtos = runs.stream().map(r -> new EvaluationRunDto(
                r.getId(),
                r.getRunName(),
                r.getAlgorithmA(),
                r.getAlgorithmB(),
                r.getSampleSize(),
                r.getSeed(),
                r.getMetrics(),
                r.getCreatedBy(),
                r.getCreatedAt()
        )).collect(Collectors.toList());
        return ResponseEntity.ok(dtos);
    }

    @GetMapping("/support/records")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get global historical support records including soft-deleted and archived cases")
    public ResponseEntity<List<SupportTicketDto>> getAdminSupportRecords() {
        return ResponseEntity.ok(supportTicketService.getAllAdminTickets());
    }

    @GetMapping("/support/complaints-all")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all complaint records including archived ones for global audit")
    public ResponseEntity<List<SupportComplaintDto>> getAllAdminComplaintsGlobal() {
        return ResponseEntity.ok(supportTicketService.getAllAdminComplaints());
    }

    // ==========================================
    // COMPLAINTS & INCIDENTS (ADMIN OVERSIGHT)
    // ==========================================

    @GetMapping("/complaints")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all complaints for administrative oversight")
    public ResponseEntity<List<SupportComplaintDto>> getAdminComplaints() {
        return ResponseEntity.ok(supportTicketService.getAllComplaints());
    }

    @PutMapping("/complaints/{id}/resolve")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Admin resolves complaint")
    public ResponseEntity<SupportComplaintDto> resolveComplaintAsAdmin(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @Valid @RequestBody SupportComplaintResolveRequest request) {
        Long adminId = userRepository.findByEmail(adminUser.getUsername())
                .map(User::getId)
                .orElseThrow(() -> new EntityNotFoundException("Admin not found"));
        return ResponseEntity.ok(supportTicketService.resolveComplaint(id, adminId, request));
    }

    @GetMapping("/incidents")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all incident reports for administrative adjudication")
    public ResponseEntity<List<IncidentReportDto>> getAdminIncidents() {
        return ResponseEntity.ok(supportTicketService.getAllIncidents());
    }

    @PutMapping("/incidents/{id}/action")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Admin takes formal action on conduct incident report")
    public ResponseEntity<IncidentReportDto> takeIncidentActionAsAdmin(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails adminUser,
            @Valid @RequestBody IncidentReportActionRequest request) {
        Long adminId = userRepository.findByEmail(adminUser.getUsername())
                .map(User::getId)
                .orElseThrow(() -> new EntityNotFoundException("Admin not found"));
        return ResponseEntity.ok(supportTicketService.takeIncidentAction(id, adminId, request));
    }
}
