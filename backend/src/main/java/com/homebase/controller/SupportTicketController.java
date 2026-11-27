package com.homebase.controller;

import com.homebase.dto.*;
import com.homebase.security.CustomUserDetails;
import com.homebase.service.SupportTicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/support")
@RequiredArgsConstructor
@Tag(name = "Customer Support", description = "AI Copilot Handoff, 2-Way Live Chat, Ticket Escalation, Complaints and Dispatch")
public class SupportTicketController {

    private final SupportTicketService supportTicketService;

    @PostMapping("/tickets")
    @Operation(summary = "Submit a customer support ticket from AI Copilot human handoff")
    public ResponseEntity<SupportTicketDto> createTicket(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SupportTicketCreateRequest request) {
        SupportTicketDto dto = supportTicketService.createTicket(userDetails.getId(), request);
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @GetMapping("/tickets/{id}")
    @Operation(summary = "Get single support ticket details by ID")
    public ResponseEntity<SupportTicketDto> getTicketById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getTicketById(id, userDetails.getId()));
    }

    @GetMapping("/tickets/my")
    @Operation(summary = "Get all support tickets filed by the authenticated tenant")
    public ResponseEntity<List<SupportTicketDto>> getMyTickets(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getRenterTickets(userDetails.getId()));
    }

    @GetMapping("/tickets/queue")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get unassigned tickets waiting in queue for support agent pickup")
    public ResponseEntity<List<SupportTicketDto>> getUnassignedQueue() {
        return ResponseEntity.ok(supportTicketService.getUnassignedQueue());
    }

    @GetMapping("/tickets/escalated")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get escalated tickets for supervisor oversight")
    public ResponseEntity<List<SupportTicketDto>> getEscalatedQueue() {
        return ResponseEntity.ok(supportTicketService.getEscalatedQueue());
    }

    @GetMapping("/tickets/assigned")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get tickets currently claimed and assigned to the authenticated agent")
    public ResponseEntity<List<SupportTicketDto>> getMyAssignedTickets(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getAssignedTickets(userDetails.getId()));
    }

    @PostMapping("/tickets/{id}/claim")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Atomically claim an unassigned support ticket from queue (first agent wins)")
    public ResponseEntity<SupportTicketDto> claimTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.claimTicket(id, userDetails.getId()));
    }

    @PostMapping("/tickets/{id}/release")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Release a claimed ticket back to the unassigned queue")
    public ResponseEntity<SupportTicketDto> releaseTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.releaseTicket(id, userDetails.getId()));
    }

    @PostMapping("/tickets/{id}/resolve")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Mark a support ticket as resolved with optional resolution summary")
    public ResponseEntity<SupportTicketDto> resolveTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) Map<String, String> body) {
        String summary = body != null ? body.get("resolutionSummary") : null;
        return ResponseEntity.ok(supportTicketService.resolveTicket(id, userDetails.getId(), summary));
    }

    @PostMapping("/tickets/{id}/reopen")
    @Operation(summary = "Reopen a resolved or closed support ticket")
    public ResponseEntity<SupportTicketDto> reopenTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : "Customer requested follow-up";
        return ResponseEntity.ok(supportTicketService.reopenTicket(id, userDetails.getId(), reason));
    }

    @PostMapping("/tickets/{id}/close")
    @Operation(summary = "Confirm and permanently close a support ticket")
    public ResponseEntity<SupportTicketDto> closeTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : "Confirmed by customer";
        return ResponseEntity.ok(supportTicketService.closeTicket(id, userDetails.getId(), reason));
    }

    @PostMapping("/tickets/{id}/takeover")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Supervisor atomically takes over an escalated ticket")
    public ResponseEntity<SupportTicketDto> takeoverTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.takeoverEscalatedTicket(id, userDetails.getId()));
    }

    // ==========================================
    // SATISFACTION RATINGS
    // ==========================================

    @PostMapping("/tickets/{id}/rate")
    @Operation(summary = "Submit a 1-5 smiley satisfaction rating and optional feedback for a resolved ticket")
    public ResponseEntity<SupportRatingDto> rateTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SupportRatingCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                supportTicketService.rateTicket(id, userDetails.getId(), request)
        );
    }

    @GetMapping("/tickets/{id}/rating")
    @Operation(summary = "Get satisfaction rating for a ticket")
    public ResponseEntity<SupportRatingDto> getTicketRating(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        SupportRatingDto rating = supportTicketService.getTicketRating(id, userDetails.getId());
        if (rating == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(rating);
    }

    // ==========================================
    // 2-WAY LIVE CHAT ENDPOINTS
    // ==========================================

    @GetMapping("/tickets/{id}/messages")
    @Operation(summary = "Get conversation message history for a support ticket")
    public ResponseEntity<List<SupportMessageDto>> getMessages(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getSupportMessages(id, userDetails.getId()));
    }

    @PostMapping("/tickets/{id}/messages")
    @Operation(summary = "Send a real-time message on a support ticket with deduplication")
    public ResponseEntity<SupportMessageDto> sendMessage(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SupportMessageSendRequest request) {
        SupportMessageDto dto = supportTicketService.saveAndBroadcastSupportMessage(
                id, userDetails.getId(), request.messageText(), request.clientMessageId()
        );
        return ResponseEntity.status(HttpStatus.CREATED).body(dto);
    }

    @PostMapping("/tickets/{id}/messages/read")
    @Operation(summary = "Mark support ticket messages as read")
    public ResponseEntity<Void> markRead(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        supportTicketService.markMessagesRead(id, userDetails.getId());
        return ResponseEntity.ok().build();
    }

    // ==========================================
    // TICKET NOTES (INTERNAL / PUBLIC)
    // ==========================================

    @PostMapping("/tickets/{id}/notes")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Add an internal or public note to a ticket")
    public ResponseEntity<TicketNoteDto> addNote(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Object> body) {
        String text = (String) body.get("noteText");
        boolean isInternal = Boolean.TRUE.equals(body.get("isInternal"));
        return ResponseEntity.status(HttpStatus.CREATED).body(
                supportTicketService.addNote(id, userDetails.getId(), text, isInternal)
        );
    }

    @GetMapping("/tickets/{id}/notes")
    @Operation(summary = "Get notes and communication log for a ticket")
    public ResponseEntity<List<TicketNoteDto>> getNotes(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getNotes(id, userDetails.getId()));
    }

    // ==========================================
    // ESCALATION ENDPOINTS
    // ==========================================

    @PostMapping("/tickets/{id}/escalate")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Escalate ticket to supervisor or admin")
    public ResponseEntity<TicketEscalationDto> escalateTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody TicketEscalateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                supportTicketService.escalateTicket(id, userDetails.getId(), request)
        );
    }

    @GetMapping("/tickets/{id}/escalations")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get escalation history for a ticket (internal staff only)")
    public ResponseEntity<List<TicketEscalationDto>> getTicketEscalations(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getTicketEscalations(id, userDetails.getId()));
    }

    @GetMapping("/escalations")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Get all platform ticket escalations")
    public ResponseEntity<List<TicketEscalationDto>> getAllEscalations() {
        return ResponseEntity.ok(supportTicketService.getAllEscalations());
    }

    @PutMapping("/escalations/{id}/resolve")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Resolve an escalation")
    public ResponseEntity<TicketEscalationDto> resolveEscalation(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("supervisorNotes") : "Escalation addressed";
        return ResponseEntity.ok(supportTicketService.resolveEscalation(id, userDetails.getId(), notes));
    }

    @PostMapping("/tickets/{id}/reassign")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN', 'OPERATIONS')")
    @Operation(summary = "Reassign a support ticket to another agent")
    public ResponseEntity<SupportTicketDto> reassignTicket(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody Map<String, Long> body) {
        Long newAgentId = body.get("newAgentId");
        if (newAgentId == null) {
            throw new IllegalArgumentException("newAgentId is required");
        }
        return ResponseEntity.ok(supportTicketService.reassignTicket(id, userDetails.getId(), newAgentId));
    }

    // ==========================================
    // COMPLAINTS ENDPOINTS
    // ==========================================

    @PostMapping("/complaints")
    @Operation(summary = "File a formal complaint against support handling or partner conduct")
    public ResponseEntity<SupportComplaintDto> createComplaint(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SupportComplaintCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                supportTicketService.createComplaint(userDetails.getId(), request)
        );
    }

    @GetMapping("/complaints/my")
    @Operation(summary = "Get complaints filed by current authenticated renter")
    public ResponseEntity<List<SupportComplaintDto>> getMyComplaints(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(supportTicketService.getRenterComplaints(userDetails.getId()));
    }

    @GetMapping("/complaints")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all complaints for supervisor/admin review")
    public ResponseEntity<List<SupportComplaintDto>> getAllComplaints() {
        return ResponseEntity.ok(supportTicketService.getAllComplaints());
    }

    @PutMapping("/complaints/{id}/investigate")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Supervisor marks complaint as under investigation and records notes")
    public ResponseEntity<SupportComplaintDto> investigateComplaint(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SupportComplaintInvestigateRequest request) {
        return ResponseEntity.ok(supportTicketService.investigateComplaint(id, userDetails.getId(), request));
    }

    @PutMapping("/complaints/{id}/escalate")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Supervisor escalates complaint to Admin for executive action")
    public ResponseEntity<SupportComplaintDto> escalateComplaintToAdmin(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @RequestBody(required = false) Map<String, String> body) {
        String reason = body != null ? body.get("reason") : "Requires administrative intervention";
        return ResponseEntity.ok(supportTicketService.escalateComplaintToAdmin(id, userDetails.getId(), reason));
    }

    @PutMapping("/complaints/{id}/resolve")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Resolve complaint with formal customer-visible resolution notes")
    public ResponseEntity<SupportComplaintDto> resolveComplaint(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody SupportComplaintResolveRequest request) {
        return ResponseEntity.ok(supportTicketService.resolveComplaint(id, userDetails.getId(), request));
    }

    // ==========================================
    // INCIDENT REPORT ENDPOINTS (CUSTOMER CONDUCT)
    // ==========================================

    @PostMapping("/incidents")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Flag customer conduct incident (harassment, offensive language, spam)")
    public ResponseEntity<IncidentReportDto> createIncident(
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody IncidentReportCreateRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(
                supportTicketService.createIncidentReport(userDetails.getId(), request)
        );
    }

    @GetMapping("/incidents")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Get all customer conduct incident reports")
    public ResponseEntity<List<IncidentReportDto>> getAllIncidents() {
        return ResponseEntity.ok(supportTicketService.getAllIncidents());
    }

    @PutMapping("/incidents/{id}/action")
    @PreAuthorize("hasAnyRole('ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Admin takes formal action on conduct incident report")
    public ResponseEntity<IncidentReportDto> takeIncidentAction(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails,
            @Valid @RequestBody IncidentReportActionRequest request) {
        return ResponseEntity.ok(supportTicketService.takeIncidentAction(id, userDetails.getId(), request));
    }

    // ==========================================
    // SOFT DELETION ENDPOINTS
    // ==========================================

    @DeleteMapping("/tickets/{id}/renter")
    @Operation(summary = "Renter soft-deletes/hides a ticket from their visible history")
    public ResponseEntity<Void> hideTicketRenter(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        supportTicketService.hideTicketForRenter(id, userDetails.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/tickets/{id}/employee")
    @PreAuthorize("hasAnyRole('SUPPORT_AGENT', 'SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Employee soft-deletes/hides an assigned ticket from their workspace")
    public ResponseEntity<Void> hideTicketEmployee(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        supportTicketService.hideTicketForEmployee(id, userDetails.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/tickets/{id}/supervisor")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Supervisor archives a ticket from their oversight workspace")
    public ResponseEntity<Void> archiveTicketSupervisor(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        supportTicketService.archiveTicketForSupervisor(id, userDetails.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/complaints/{id}/renter")
    @Operation(summary = "Renter soft-deletes/hides a complaint from their visible history")
    public ResponseEntity<Void> hideComplaintRenter(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        supportTicketService.hideComplaintForRenter(id, userDetails.getId());
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/complaints/{id}/supervisor")
    @PreAuthorize("hasAnyRole('SUPPORT_SUPERVISOR', 'ADMIN', 'SUPER_ADMIN')")
    @Operation(summary = "Supervisor archives a complaint from their workspace")
    public ResponseEntity<Void> archiveComplaintSupervisor(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        supportTicketService.archiveComplaintForSupervisor(id, userDetails.getId());
        return ResponseEntity.noContent().build();
    }
}
