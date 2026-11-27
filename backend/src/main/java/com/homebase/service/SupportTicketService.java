package com.homebase.service;

import com.homebase.dto.*;
import com.homebase.model.*;
import com.homebase.repository.*;
import com.homebase.websocket.RentWiseWebSocketSessionRegistry;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.time.Year;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class SupportTicketService {

    private final SupportTicketRepository ticketRepository;
    private final TicketNoteRepository noteRepository;
    private final SupportMessageRepository supportMessageRepository;
    private final TicketEscalationRepository ticketEscalationRepository;
    private final UserRepository userRepository;
    private final RentWiseWebSocketSessionRegistry sessionRegistry;
    private final SupportRatingRepository ratingRepository;
    private final SupportComplaintRepository complaintRepository;
    private final IncidentReportRepository incidentReportRepository;

    @Transactional
    public SupportTicketDto createTicket(Long renterId, SupportTicketCreateRequest req) {
        User renter = userRepository.findById(renterId)
                .orElseThrow(() -> new EntityNotFoundException("Renter not found: " + renterId));

        // 1. Idempotency Check
        if (req.idempotencyKey() != null && !req.idempotencyKey().isBlank()) {
            Optional<SupportTicket> existingByIdemp = ticketRepository.findByIdempotencyKey(req.idempotencyKey());
            if (existingByIdemp.isPresent()) {
                log.info("Returning existing ticket {} matching idempotency key {}",
                        existingByIdemp.get().getTicketNumber(), req.idempotencyKey());
                return toDto(existingByIdemp.get());
            }
        }

        // 2. Reuse active open ticket if renter already has one in progress or waiting
        List<String> activeStatuses = List.of("WAITING_FOR_AGENT", "IN_PROGRESS", "ESCALATED");
        Optional<SupportTicket> existingOpen = ticketRepository.findFirstByRenterIdAndStatusInOrderByCreatedAtDesc(
                renterId, activeStatuses);
        if (existingOpen.isPresent()) {
            log.info("Renter {} already has open ticket {}, reusing it",
                    renterId, existingOpen.get().getTicketNumber());
            return toDto(existingOpen.get());
        }

        String ticketNumber = generateTicketNumber();

        SupportTicket ticket = SupportTicket.builder()
                .ticketNumber(ticketNumber)
                .renter(renter)
                .subject(req.subject())
                .category(req.category().toUpperCase())
                .initialSummary(req.initialSummary())
                .aiTranscript(req.aiTranscript())
                .priority(req.priority() != null ? req.priority().toUpperCase() : "MEDIUM")
                .status("WAITING_FOR_AGENT")
                .escalatedToSupervisor(false)
                .idempotencyKey(req.idempotencyKey())
                .build();

        ticket = ticketRepository.save(ticket);
        SupportTicketDto dto = toDto(ticket);

        // Broadcast alert ONLY to active support agents (Supervisors do NOT receive normal requests)
        long waitingCount = ticketRepository.countByStatus("WAITING_FOR_AGENT");
        Map<String, Object> alertPayload = Map.of(
                "type", "EVT_SUPPORT_TICKET_ALERT",
                "payload", Map.of(
                        "ticket", dto,
                        "waitingCount", waitingCount,
                        "isRedAlert", true,
                        "alertMessage", "Incoming human support request from " + renter.getName() + " (" + ticket.getCategory() + ")"
                )
        );

        broadcastToRole("ROLE_SUPPORT_AGENT", alertPayload);

        return dto;
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getUnassignedQueue() {
        return ticketRepository.findByStatusOrderByCreatedAtAsc("WAITING_FOR_AGENT")
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getEscalatedQueue() {
        return ticketRepository.findByStatusOrderByCreatedAtAsc("ESCALATED")
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getAssignedTickets(Long agentId) {
        return ticketRepository.findByAssignedAgentIdAndHiddenByEmployeeFalseOrderByUpdatedAtDesc(agentId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getRenterTickets(Long renterId) {
        return ticketRepository.findByRenterIdAndHiddenByRenterFalseOrderByCreatedAtDesc(renterId)
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public SupportTicketDto getTicketById(Long ticketId, Long userId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        assertAccess(ticket, userId);
        return toDto(ticket);
    }

    private String generateTicketNumber() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 10).toUpperCase();
        return "TICK-" + Year.now().getValue() + "-" + suffix;
    }

    private String generateComplaintNumber() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "CMP-" + Year.now().getValue() + "-" + suffix;
    }

    private String generateIncidentNumber() {
        String suffix = UUID.randomUUID().toString().replace("-", "").substring(0, 8).toUpperCase();
        return "INC-" + Year.now().getValue() + "-" + suffix;
    }

    @Transactional
    public SupportTicketDto claimTicket(Long ticketId, Long agentId) {
        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new EntityNotFoundException("Agent not found: " + agentId));

        int updated = ticketRepository.claimTicketAtomically(ticketId, agent);
        if (updated == 0) {
            throw new IllegalStateException("Ticket was already claimed by another support agent or is no longer waiting.");
        }

        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        SupportTicketDto dto = toDto(ticket);
        long waitingCount = ticketRepository.countByStatus("WAITING_FOR_AGENT");

        Map<String, Object> claimNotice = Map.of(
                "type", "EVT_TICKET_CLAIMED",
                "payload", Map.of(
                        "ticketId", ticketId,
                        "agentId", agentId,
                        "agentName", agent.getName(),
                        "waitingCount", waitingCount
                )
        );
        broadcastToRole("ROLE_SUPPORT_AGENT", claimNotice);

        sessionRegistry.sendToUser(ticket.getRenter().getId(), Map.of(
                "type", "EVT_TICKET_CLAIMED",
                "payload", dto
        ));

        return dto;
    }

    @Transactional
    public SupportTicketDto releaseTicket(Long ticketId, Long agentId) {
        int updated = ticketRepository.releaseTicketAtomically(ticketId, agentId);
        if (updated == 0) {
            throw new IllegalStateException("Cannot release ticket: not assigned to you or already closed.");
        }

        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        SupportTicketDto dto = toDto(ticket);
        long waitingCount = ticketRepository.countByStatus("WAITING_FOR_AGENT");

        Map<String, Object> alert = Map.of(
                "type", "EVT_SUPPORT_TICKET_ALERT",
                "payload", Map.of(
                        "ticket", dto,
                        "waitingCount", waitingCount,
                        "isRedAlert", true,
                        "alertMessage", "Ticket " + ticket.getTicketNumber() + " returned to unassigned queue"
                )
        );
        broadcastToRole("ROLE_SUPPORT_AGENT", alert);

        return dto;
    }

    @Transactional
    public SupportTicketDto resolveTicket(Long ticketId, Long agentId, String resolutionSummary) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User actor = userRepository.findById(agentId).orElseThrow();
        boolean isAssigned = ticket.getAssignedAgent() != null && ticket.getAssignedAgent().getId().equals(agentId);
        boolean isPrivileged = actor.getRoles().stream().anyMatch(r ->
                r.equals("ROLE_SUPPORT_SUPERVISOR") || r.equals("ROLE_ADMIN") || r.equals("ROLE_SUPER_ADMIN") || r.equals("ROLE_OPERATIONS")
        );

        if (!isAssigned && !isPrivileged) {
            throw new AccessDeniedException("Only the assigned agent or a supervisor can resolve this ticket.");
        }

        ticket.setStatus("RESOLVED");
        ticket.setResolvedAt(OffsetDateTime.now());
        if (resolutionSummary != null && !resolutionSummary.isBlank()) {
            ticket.setResolutionSummary(resolutionSummary);
        }
        ticket = ticketRepository.save(ticket);
        SupportTicketDto dto = toDto(ticket);

        Map<String, Object> resolvedEvent = Map.of(
                "type", "EVT_TICKET_RESOLVED",
                "payload", dto
        );
        sessionRegistry.sendToUser(ticket.getRenter().getId(), resolvedEvent);
        if (ticket.getAssignedAgent() != null) {
            sessionRegistry.sendToUser(ticket.getAssignedAgent().getId(), resolvedEvent);
        }

        // Stop any active typing indicators immediately
        Map<String, Object> stopTyping = Map.of(
                "type", "EVT_SUPPORT_TYPING",
                "payload", Map.of("ticketId", ticketId, "isTyping", false)
        );
        sessionRegistry.sendToUser(ticket.getRenter().getId(), stopTyping);
        if (ticket.getAssignedAgent() != null) {
            sessionRegistry.sendToUser(ticket.getAssignedAgent().getId(), stopTyping);
        }

        return dto;
    }

    @Transactional
    public SupportTicketDto reopenTicket(Long ticketId, Long userId, String reason) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        boolean isRenter = ticket.getRenter().getId().equals(userId);
        boolean isStaff = isStaffUser(user);

        if (!isRenter && !isStaff) {
            throw new AccessDeniedException("Only the renter or support staff can reopen this ticket.");
        }

        if (!"RESOLVED".equalsIgnoreCase(ticket.getStatus()) && !"CLOSED".equalsIgnoreCase(ticket.getStatus())) {
            throw new IllegalStateException("Only resolved or closed tickets can be reopened. Current status: " + ticket.getStatus());
        }

        // Reopen explicitly back to normal incoming queue for support agents
        ticket.setStatus("WAITING_FOR_AGENT");
        ticket.setAssignedAgent(null); // Unassign so an agent can atomically claim it afresh
        ticket.setEscalatedToSupervisor(false);
        ticket.setReopenedAt(OffsetDateTime.now());
        ticket.setResolvedAt(null);
        ticket.setClosedAt(null);
        ticket = ticketRepository.save(ticket);

        TicketNote note = TicketNote.builder()
                .ticket(ticket)
                .author(user)
                .noteText("Ticket reopened: " + (reason != null && !reason.isBlank() ? reason : "Customer requested follow-up"))
                .isInternal(false)
                .build();
        noteRepository.save(note);

        SupportTicketDto dto = toDto(ticket);

        long waitingCount = ticketRepository.countByStatus("WAITING_FOR_AGENT");
        Map<String, Object> alert = Map.of(
                "type", "EVT_SUPPORT_TICKET_ALERT",
                "payload", Map.of(
                        "ticket", dto,
                        "waitingCount", waitingCount,
                        "isRedAlert", true,
                        "alertMessage", "Reopened ticket " + ticket.getTicketNumber() + " waiting in queue"
                )
        );
        broadcastToRole("ROLE_SUPPORT_AGENT", alert);

        Map<String, Object> event = Map.of(
                "type", "EVT_TICKET_REOPENED",
                "payload", Map.of(
                        "ticket", dto,
                        "reopenedBy", user.getName(),
                        "reason", reason != null ? reason : ""
                )
        );
        sessionRegistry.sendToUser(ticket.getRenter().getId(), event);

        return dto;
    }

    @Transactional
    public SupportTicketDto closeTicket(Long ticketId, Long userId, String reason) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        assertAccess(ticket, userId);

        ticket.setStatus("CLOSED");
        ticket.setClosedAt(OffsetDateTime.now());
        if (ticket.getResolvedAt() == null) {
            ticket.setResolvedAt(OffsetDateTime.now());
        }
        ticket = ticketRepository.save(ticket);

        TicketNote note = TicketNote.builder()
                .ticket(ticket)
                .author(user)
                .noteText("Ticket permanently closed: " + (reason != null && !reason.isBlank() ? reason : "Confirmed by user"))
                .isInternal(false)
                .build();
        noteRepository.save(note);

        SupportTicketDto dto = toDto(ticket);
        Map<String, Object> event = Map.of(
                "type", "EVT_TICKET_CLOSED",
                "payload", dto
        );
        sessionRegistry.sendToUser(ticket.getRenter().getId(), event);
        if (ticket.getAssignedAgent() != null) {
            sessionRegistry.sendToUser(ticket.getAssignedAgent().getId(), event);
        }
        return dto;
    }

    @Transactional
    public SupportTicketDto takeoverEscalatedTicket(Long ticketId, Long supervisorId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User supervisor = userRepository.findById(supervisorId)
                .orElseThrow(() -> new EntityNotFoundException("Supervisor not found: " + supervisorId));

        boolean isSupervisorOrAdmin = supervisor.getRoles().stream().anyMatch(r ->
                r.equals("ROLE_SUPPORT_SUPERVISOR") || r.equals("ROLE_ADMIN") || r.equals("ROLE_SUPER_ADMIN")
        );
        if (!isSupervisorOrAdmin) {
            throw new AccessDeniedException("Only supervisors and admins can take over escalated tickets.");
        }

        ticket.setAssignedAgent(supervisor);
        ticket.setStatus("IN_PROGRESS");
        ticket = ticketRepository.save(ticket);

        SupportTicketDto dto = toDto(ticket);

        Map<String, Object> event = Map.of(
                "type", "EVT_TICKET_TAKEOVER",
                "payload", Map.of(
                        "ticket", dto,
                        "supervisorId", supervisor.getId(),
                        "supervisorName", supervisor.getName(),
                        "designation", "Support Supervisor"
                )
        );
        sessionRegistry.sendToUser(ticket.getRenter().getId(), event);
        broadcastToRole("ROLE_SUPPORT_SUPERVISOR", event);

        return dto;
    }

    @Transactional
    public SupportTicketDto reassignTicket(Long ticketId, Long supervisorId, Long newAgentId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User supervisor = userRepository.findById(supervisorId).orElseThrow();
        boolean isPrivileged = supervisor.getRoles().stream().anyMatch(r ->
                r.equals("ROLE_SUPPORT_SUPERVISOR") || r.equals("ROLE_ADMIN") || r.equals("ROLE_SUPER_ADMIN") || r.equals("ROLE_OPERATIONS")
        );
        if (!isPrivileged) {
            throw new AccessDeniedException("Only supervisors or administrators can reassign tickets.");
        }

        User newAgent = userRepository.findById(newAgentId)
                .orElseThrow(() -> new EntityNotFoundException("Target agent not found: " + newAgentId));

        Long oldAgentId = ticket.getAssignedAgent() != null ? ticket.getAssignedAgent().getId() : null;
        ticket.setAssignedAgent(newAgent);
        ticket.setStatus("IN_PROGRESS");
        ticket = ticketRepository.save(ticket);

        SupportTicketDto dto = toDto(ticket);

        sessionRegistry.sendToUser(newAgentId, Map.of(
                "type", "EVT_TICKET_ASSIGNED_TO_YOU",
                "payload", dto
        ));

        if (oldAgentId != null && !oldAgentId.equals(newAgentId)) {
            sessionRegistry.sendToUser(oldAgentId, Map.of(
                    "type", "EVT_TICKET_REASSIGNED_AWAY",
                    "payload", Map.of("ticketId", ticketId, "newAgentName", newAgent.getName())
            ));
        }

        sessionRegistry.sendToUser(ticket.getRenter().getId(), Map.of(
                "type", "EVT_TICKET_AGENT_UPDATED",
                "payload", dto
        ));

        return dto;
    }

    // ==========================================
    // 2-WAY LIVE CHAT MESSAGING
    // ==========================================

    @Transactional
    public SupportMessageDto saveAndBroadcastSupportMessage(Long ticketId, Long senderId, String text) {
        return saveAndBroadcastSupportMessage(ticketId, senderId, text, null);
    }

    @Transactional
    public SupportMessageDto saveAndBroadcastSupportMessage(Long ticketId, Long senderId, String text, String clientMessageId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User sender = userRepository.findById(senderId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + senderId));

        assertAccess(ticket, senderId);

        // Terminal state enforcement: No messaging permitted once resolved or permanently closed
        if ("RESOLVED".equalsIgnoreCase(ticket.getStatus()) || "CLOSED".equalsIgnoreCase(ticket.getStatus())) {
            throw new IllegalStateException("This support conversation has ended and is resolved. No further messages can be sent.");
        }

        // Escalation intermediate state: Messages paused until supervisor takes over
        if ("ESCALATED".equalsIgnoreCase(ticket.getStatus())) {
            throw new IllegalStateException("Ticket is currently being connected to a Supervisor. Messaging will resume once a supervisor joins.");
        }

        // Active ownership enforcement for staff: only current assigned agent (or supervisor post-takeover) can send messages
        boolean isRenter = ticket.getRenter().getId().equals(senderId);
        if (!isRenter) {
            if (ticket.getAssignedAgent() == null || !ticket.getAssignedAgent().getId().equals(senderId)) {
                throw new AccessDeniedException("You are not the currently active assigned agent for this support conversation.");
            }
        }

        // Deduplication check by clientMessageId
        if (clientMessageId != null && !clientMessageId.isBlank()) {
            Optional<SupportMessage> dup = supportMessageRepository.findFirstByTicketIdAndClientMessageId(ticketId, clientMessageId);
            if (dup.isPresent()) {
                log.info("Duplicate clientMessageId {} for ticket {}, returning existing message", clientMessageId, ticketId);
                return toMessageDto(dup.get());
            }
        }

        String role = determineSenderRole(sender, ticket);

        SupportMessage message = SupportMessage.builder()
                .ticket(ticket)
                .sender(sender)
                .senderRole(role)
                .messageText(text)
                .clientMessageId(clientMessageId)
                .isRead(false)
                .build();

        message = supportMessageRepository.save(message);
        ticket.setUpdatedAt(OffsetDateTime.now());
        ticketRepository.save(ticket);

        SupportMessageDto dto = toMessageDto(message);

        Map<String, Object> wsEvent = Map.of(
                "type", "EVT_SUPPORT_MESSAGE",
                "payload", dto
        );

        // Send to Renter
        sessionRegistry.sendToUser(ticket.getRenter().getId(), wsEvent);

        // Send to Assigned Agent/Supervisor
        if (ticket.getAssignedAgent() != null) {
            sessionRegistry.sendToUser(ticket.getAssignedAgent().getId(), wsEvent);
        }

        return dto;
    }

    @Transactional
    public List<SupportMessageDto> getSupportMessages(Long ticketId, Long userId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        assertAccess(ticket, userId);
        supportMessageRepository.markAllReadForTicket(ticketId, userId);

        return supportMessageRepository.findByTicketIdOrderByCreatedAtAsc(ticketId)
                .stream()
                .map(this::toMessageDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void markMessagesRead(Long ticketId, Long userId) {
        supportMessageRepository.markAllReadForTicket(ticketId, userId);
    }

    // ==========================================
    // SATISFACTION RATINGS
    // ==========================================

    @Transactional
    public SupportRatingDto rateTicket(Long ticketId, Long renterId, SupportRatingCreateRequest req) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        if (!ticket.getRenter().getId().equals(renterId)) {
            throw new AccessDeniedException("Only the ticket creator can submit a satisfaction rating.");
        }

        if (req.score() < 1 || req.score() > 5) {
            throw new IllegalArgumentException("Rating score must be between 1 and 5.");
        }

        ticket.setSatisfactionScore(req.score());
        ticketRepository.save(ticket);

        User renter = ticket.getRenter();
        User agent = ticket.getAssignedAgent();

        Optional<SupportRating> existing = ratingRepository.findByTicketId(ticketId);
        SupportRating rating;
        if (existing.isPresent()) {
            rating = existing.get();
            rating.setScore(req.score());
            rating.setFeedback(req.feedback());
        } else {
            rating = SupportRating.builder()
                    .ticket(ticket)
                    .renter(renter)
                    .agent(agent)
                    .score(req.score())
                    .feedback(req.feedback())
                    .build();
        }
        rating = ratingRepository.save(rating);

        return toRatingDto(rating);
    }

    @Transactional(readOnly = true)
    public SupportRatingDto getTicketRating(Long ticketId, Long userId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));
        assertAccess(ticket, userId);
        return ratingRepository.findByTicketId(ticketId)
                .map(this::toRatingDto)
                .orElse(null);
    }

    // ==========================================
    // ESCALATION MECHANISM (INTERNAL)
    // ==========================================

    @Transactional
    public TicketEscalationDto escalateTicket(Long ticketId, Long agentId, TicketEscalateRequest req) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User agent = userRepository.findById(agentId)
                .orElseThrow(() -> new EntityNotFoundException("Agent not found: " + agentId));

        boolean isStaff = isStaffUser(agent);
        if (!isStaff) {
            throw new AccessDeniedException("Only authorized staff can escalate support tickets.");
        }

        // Validate employee owns the active conversation
        boolean isOwner = ticket.getAssignedAgent() != null && ticket.getAssignedAgent().getId().equals(agentId);
        boolean isPrivileged = agent.getRoles().stream().anyMatch(r ->
                r.equals("ROLE_ADMIN") || r.equals("ROLE_SUPER_ADMIN") || r.equals("ROLE_SUPPORT_SUPERVISOR")
        );
        if (!isOwner && !isPrivileged) {
            throw new AccessDeniedException("Only the currently assigned agent can escalate this ticket.");
        }

        User supervisor = null;
        if (req.supervisorId() != null) {
            supervisor = userRepository.findById(req.supervisorId()).orElse(null);
        }

        TicketEscalation escalation = TicketEscalation.builder()
                .ticket(ticket)
                .escalatedBy(agent)
                .supervisor(supervisor)
                .reason(req.reason())
                .priority(req.priority() != null ? req.priority().toUpperCase() : "HIGH")
                .status("PENDING")
                .supervisorNotes(req.supervisorNotes())
                .build();

        escalation = ticketEscalationRepository.save(escalation);

        // Active messaging ownership of former employee ends
        ticket.setStatus("ESCALATED");
        ticket.setEscalatedToSupervisor(true);
        ticket.setEscalatedAt(OffsetDateTime.now());
        ticket.setAssignedAgent(null);
        ticket = ticketRepository.save(ticket);

        TicketEscalationDto dto = toEscalationDto(escalation);

        Map<String, Object> alert = Map.of(
                "type", "EVT_TICKET_ESCALATED",
                "payload", Map.of(
                        "escalation", dto,
                        "ticket", toDto(ticket)
                )
        );
        broadcastToRole("ROLE_SUPPORT_SUPERVISOR", alert);
        broadcastToRole("ROLE_ADMIN", alert);
        broadcastToRole("ROLE_SUPER_ADMIN", alert);

        sessionRegistry.sendToUser(ticket.getRenter().getId(), Map.of(
                "type", "EVT_TICKET_ESCALATED",
                "payload", toDto(ticket)
        ));

        return dto;
    }

    @Transactional(readOnly = true)
    public List<TicketEscalationDto> getTicketEscalations(Long ticketId, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));
        if (!isStaffUser(user)) {
            throw new AccessDeniedException("Escalation records are strictly internal staff information.");
        }
        return ticketEscalationRepository.findByTicketIdOrderByCreatedAtDesc(ticketId)
                .stream()
                .map(this::toEscalationDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<TicketEscalationDto> getAllEscalations() {
        return ticketEscalationRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toEscalationDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public TicketEscalationDto resolveEscalation(Long escalationId, Long supervisorId, String notes) {
        TicketEscalation esc = ticketEscalationRepository.findById(escalationId)
                .orElseThrow(() -> new EntityNotFoundException("Escalation not found: " + escalationId));

        User supervisor = userRepository.findById(supervisorId)
                .orElseThrow(() -> new EntityNotFoundException("Supervisor not found: " + supervisorId));
        if (!isStaffUser(supervisor)) {
            throw new AccessDeniedException("Only supervisors or administrators can resolve escalations.");
        }

        esc.setStatus("RESOLVED");
        esc.setSupervisor(supervisor);
        esc.setSupervisorNotes(notes);
        esc.setResolvedAt(OffsetDateTime.now());
        esc = ticketEscalationRepository.save(esc);

        return toEscalationDto(esc);
    }

    // ==========================================
    // COMPLAINTS MANAGEMENT
    // ==========================================

    @Transactional
    public SupportComplaintDto createComplaint(Long renterId, SupportComplaintCreateRequest req) {
        User renter = userRepository.findById(renterId)
                .orElseThrow(() -> new EntityNotFoundException("Renter not found: " + renterId));

        SupportTicket ticket = null;
        if (req.relatedTicketId() != null) {
            ticket = ticketRepository.findById(req.relatedTicketId()).orElse(null);
        }

        String complaintReference = generateComplaintNumber();

        SupportComplaint complaint = SupportComplaint.builder()
                .complaintReference(complaintReference)
                .renter(renter)
                .category(req.category() != null ? req.category().toUpperCase() : "SERVICE_QUALITY")
                .targetType(req.targetType() != null ? req.targetType().toUpperCase() : "SERVICE")
                .targetId(req.targetId())
                .relatedTicket(ticket)
                .description(req.description())
                .status("SUBMITTED")
                .build();

        complaint = complaintRepository.save(complaint);
        SupportComplaintDto dto = toComplaintDto(complaint);

        Map<String, Object> alert = Map.of(
                "type", "EVT_COMPLAINT_CREATED",
                "payload", dto
        );
        broadcastToRole("ROLE_SUPPORT_SUPERVISOR", alert);
        broadcastToRole("ROLE_ADMIN", alert);
        broadcastToRole("ROLE_SUPER_ADMIN", alert);

        return dto;
    }

    @Transactional(readOnly = true)
    public List<SupportComplaintDto> getRenterComplaints(Long renterId) {
        return complaintRepository.findByRenterIdAndHiddenByRenterFalseOrderByCreatedAtDesc(renterId)
                .stream()
                .map(this::toComplaintDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SupportComplaintDto> getAllComplaints() {
        return complaintRepository.findByArchivedBySupervisorFalseOrderByCreatedAtDesc()
                .stream()
                .map(this::toComplaintDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public SupportComplaintDto investigateComplaint(Long complaintId, Long supervisorId, SupportComplaintInvestigateRequest req) {
        SupportComplaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found: " + complaintId));

        User supervisor = userRepository.findById(supervisorId)
                .orElseThrow(() -> new EntityNotFoundException("Supervisor not found: " + supervisorId));

        complaint.setSupervisor(supervisor);
        complaint.setStatus(req.status() != null && !req.status().isBlank() ? req.status() : "UNDER_REVIEW");
        if (req.investigationNotes() != null) {
            complaint.setInvestigationNotes(req.investigationNotes());
        }
        if (req.renterVisibleUpdate() != null && !req.renterVisibleUpdate().isBlank()) {
            complaint.setRenterVisibleUpdate(req.renterVisibleUpdate());
        }
        complaint = complaintRepository.save(complaint);
        SupportComplaintDto dto = toComplaintDto(complaint);

        sessionRegistry.sendToUser(complaint.getRenter().getId(), Map.of(
                "type", "EVT_COMPLAINT_UPDATED",
                "payload", dto
        ));

        return dto;
    }

    @Transactional
    public SupportComplaintDto escalateComplaintToAdmin(Long complaintId, Long supervisorId, String reason) {
        SupportComplaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found: " + complaintId));

        User supervisor = userRepository.findById(supervisorId)
                .orElseThrow(() -> new EntityNotFoundException("Supervisor not found: " + supervisorId));

        complaint.setSupervisor(supervisor);
        complaint.setStatus("ESCALATED_TO_ADMIN");
        if (reason != null && !reason.isBlank()) {
            String existingNotes = complaint.getInvestigationNotes() != null ? complaint.getInvestigationNotes() + "\n" : "";
            complaint.setInvestigationNotes(existingNotes + "Escalated to Admin: " + reason);
        }
        complaint = complaintRepository.save(complaint);

        Map<String, Object> alert = Map.of(
                "type", "EVT_COMPLAINT_ESCALATED_ADMIN",
                "payload", toComplaintDto(complaint)
        );
        broadcastToRole("ROLE_ADMIN", alert);
        broadcastToRole("ROLE_SUPER_ADMIN", alert);

        return toComplaintDto(complaint);
    }

    @Transactional
    public SupportComplaintDto resolveComplaint(Long complaintId, Long resolverId, SupportComplaintResolveRequest req) {
        SupportComplaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found: " + complaintId));

        complaint.setStatus("RESOLVED");
        complaint.setResolutionNotes(req.resolutionNotes());
        complaint.setResolvedAt(OffsetDateTime.now());
        complaint = complaintRepository.save(complaint);

        SupportComplaintDto dto = toComplaintDto(complaint);

        sessionRegistry.sendToUser(complaint.getRenter().getId(), Map.of(
                "type", "EVT_COMPLAINT_RESOLVED",
                "payload", dto
        ));

        return dto;
    }

    // ==========================================
    // INCIDENT REPORTS (CUSTOMER CONDUCT)
    // ==========================================

    @Transactional
    public IncidentReportDto createIncidentReport(Long reporterId, IncidentReportCreateRequest req) {
        User reporter = userRepository.findById(reporterId)
                .orElseThrow(() -> new EntityNotFoundException("Staff not found: " + reporterId));

        if (!isStaffUser(reporter)) {
            throw new AccessDeniedException("Only staff members can report customer conduct incidents.");
        }

        User subjectUser = null;
        if (req.subjectUserId() != null) {
            subjectUser = userRepository.findById(req.subjectUserId()).orElse(null);
        }

        SupportTicket ticket = null;
        if (req.relatedTicketId() != null) {
            ticket = ticketRepository.findById(req.relatedTicketId()).orElse(null);
        }

        SupportComplaint complaint = null;
        if (req.relatedComplaintId() != null) {
            complaint = complaintRepository.findById(req.relatedComplaintId()).orElse(null);
        }

        String incidentReference = generateIncidentNumber();

        IncidentReport incident = IncidentReport.builder()
                .incidentReference(incidentReference)
                .incidentType(req.incidentType() != null ? req.incidentType().toUpperCase() : "CUSTOMER_CONDUCT")
                .reportedBy(reporter)
                .subjectUser(subjectUser)
                .relatedTicket(ticket)
                .relatedComplaint(complaint)
                .severity(req.severity() != null ? req.severity().toUpperCase() : "MEDIUM")
                .reason(req.reason())
                .evidence(req.evidence())
                .status("REPORTED")
                .adminAction("NO_ACTION")
                .build();

        incident = incidentReportRepository.save(incident);
        IncidentReportDto dto = toIncidentDto(incident);

        Map<String, Object> alert = Map.of(
                "type", "EVT_INCIDENT_REPORTED",
                "payload", dto
        );
        broadcastToRole("ROLE_ADMIN", alert);
        broadcastToRole("ROLE_SUPER_ADMIN", alert);

        return dto;
    }

    @Transactional(readOnly = true)
    public List<IncidentReportDto> getAllIncidents() {
        return incidentReportRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toIncidentDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public IncidentReportDto takeIncidentAction(Long incidentId, Long adminId, IncidentReportActionRequest req) {
        IncidentReport incident = incidentReportRepository.findById(incidentId)
                .orElseThrow(() -> new EntityNotFoundException("Incident not found: " + incidentId));

        User admin = userRepository.findById(adminId)
                .orElseThrow(() -> new EntityNotFoundException("Admin not found: " + adminId));

        boolean isAdmin = admin.getRoles().stream().anyMatch(r -> r.equals("ROLE_ADMIN") || r.equals("ROLE_SUPER_ADMIN"));
        if (!isAdmin) {
            throw new AccessDeniedException("Only administrators can take action on incident reports.");
        }

        incident.setStatus("ACTION_TAKEN");
        incident.setAdminAction(req.adminAction());
        incident.setAdminNotes(req.adminNotes());
        incident.setResolvedAt(OffsetDateTime.now());
        incident = incidentReportRepository.save(incident);

        if ("SUSPENSION".equalsIgnoreCase(req.adminAction()) && incident.getSubjectUser() != null) {
            User target = incident.getSubjectUser();
            target.setIsActive(false);
            userRepository.save(target);
        } else if ("DEACTIVATION".equalsIgnoreCase(req.adminAction()) && incident.getSubjectUser() != null) {
            User target = incident.getSubjectUser();
            target.setIsActive(false);
            userRepository.save(target);
        }

        return toIncidentDto(incident);
    }

    // ==========================================
    // TICKET NOTES (INTERNAL/PUBLIC)
    // ==========================================

    @Transactional
    public TicketNoteDto addNote(Long ticketId, Long authorId, String text, boolean isInternal) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User author = userRepository.findById(authorId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + authorId));

        TicketNote note = TicketNote.builder()
                .ticket(ticket)
                .author(author)
                .noteText(text)
                .isInternal(isInternal)
                .build();

        note = noteRepository.save(note);
        TicketNoteDto dto = toNoteDto(note);

        if (!isInternal) {
            sessionRegistry.sendToUser(ticket.getRenter().getId(), Map.of(
                    "type", "EVT_TICKET_NOTE_ADDED",
                    "payload", dto
            ));
        }

        return dto;
    }

    @Transactional(readOnly = true)
    public List<TicketNoteDto> getNotes(Long ticketId, Long userId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        boolean isStaff = isStaffUser(user);

        if (!isStaff && !ticket.getRenter().getId().equals(userId)) {
            throw new AccessDeniedException("You are not authorized to view this ticket's notes");
        }

        if (isStaff) {
            return noteRepository.findByTicketIdOrderByCreatedAtAsc(ticketId)
                    .stream()
                    .map(this::toNoteDto)
                    .collect(Collectors.toList());
        } else {
            return noteRepository.findByTicketIdAndIsInternalFalseOrderByCreatedAtAsc(ticketId)
                    .stream()
                    .map(this::toNoteDto)
                    .collect(Collectors.toList());
        }
    }

    // ==========================================
    // HELPER METHODS
    // ==========================================

    private void assertAccess(SupportTicket ticket, Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new EntityNotFoundException("User not found: " + userId));

        if (isStaffUser(user)) {
            return;
        }

        if (ticket.getRenter().getId().equals(userId)) {
            return;
        }

        throw new AccessDeniedException("You are not authorized to view or access this support ticket.");
    }

    private boolean isStaffUser(User user) {
        return user.getRoles().stream().anyMatch(r ->
                r.equals("ROLE_SUPPORT_AGENT")
                        || r.equals("ROLE_SUPPORT_SUPERVISOR")
                        || r.equals("ROLE_ADMIN")
                        || r.equals("ROLE_SUPER_ADMIN")
                        || r.equals("ROLE_OPERATIONS")
        );
    }

    private String determineSenderRole(User sender, SupportTicket ticket) {
        if (sender.getId().equals(ticket.getRenter().getId())) {
            return "RENTER";
        }
        if (sender.getRoles().contains("ROLE_SUPPORT_SUPERVISOR")) {
            return "SUPPORT_SUPERVISOR";
        }
        if (sender.getRoles().contains("ROLE_ADMIN") || sender.getRoles().contains("ROLE_SUPER_ADMIN")) {
            return "ADMIN";
        }
        if (sender.getRoles().contains("ROLE_SUPPORT_AGENT")) {
            return "SUPPORT_AGENT";
        }
        return "STAFF";
    }

    private void broadcastToRole(String role, Object payload) {
        Collection<Long> connectedIds = sessionRegistry.getConnectedUserIds();
        if (connectedIds.isEmpty()) {
            return;
        }
        userRepository.findAllById(connectedIds).forEach(u -> {
            if (u.getRoles().contains(role)) {
                sessionRegistry.sendToUser(u.getId(), payload);
            }
        });
    }

    public SupportTicketDto toDto(SupportTicket t) {
        return new SupportTicketDto(
                t.getId(),
                t.getTicketNumber(),
                t.getRenter().getId(),
                t.getRenter().getName(),
                t.getRenter().getEmail(),
                t.getSubject(),
                t.getCategory(),
                t.getInitialSummary(),
                t.getAiTranscript(),
                t.getPriority(),
                t.getStatus(),
                t.getAssignedAgent() != null ? t.getAssignedAgent().getId() : null,
                t.getAssignedAgent() != null ? t.getAssignedAgent().getName() : null,
                t.getEscalatedToSupervisor(),
                t.getEscalatedAt(),
                t.getResolvedAt(),
                t.getResolutionSummary(),
                t.getIdempotencyKey(),
                t.getSatisfactionScore(),
                t.getReopenedAt(),
                t.getClosedAt(),
                t.getHiddenByRenter(),
                t.getHiddenByEmployee(),
                t.getArchivedBySupervisor(),
                t.getCreatedAt(),
                t.getUpdatedAt()
        );
    }

    // ==========================================
    // INDEPENDENT PORTAL SOFT DELETION
    // ==========================================

    @Transactional
    public void hideTicketForRenter(Long ticketId, Long renterId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));
        if (!ticket.getRenter().getId().equals(renterId)) {
            throw new AccessDeniedException("You can only remove your own support tickets.");
        }
        ticket.setHiddenByRenter(true);
        ticket.setHiddenByRenterAt(OffsetDateTime.now());
        ticketRepository.save(ticket);
    }

    @Transactional
    public void hideTicketForEmployee(Long ticketId, Long employeeId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));
        User user = userRepository.findById(employeeId).orElseThrow();
        if (!isStaffUser(user)) {
            throw new AccessDeniedException("Only support staff can remove tickets from workspace.");
        }
        ticket.setHiddenByEmployee(true);
        ticket.setHiddenByEmployeeAt(OffsetDateTime.now());
        ticketRepository.save(ticket);
    }

    @Transactional
    public void archiveTicketForSupervisor(Long ticketId, Long supervisorId) {
        SupportTicket ticket = ticketRepository.findById(ticketId)
                .orElseThrow(() -> new EntityNotFoundException("Ticket not found: " + ticketId));
        User user = userRepository.findById(supervisorId).orElseThrow();
        if (!isStaffUser(user)) {
            throw new AccessDeniedException("Only supervisors can archive tickets.");
        }
        ticket.setArchivedBySupervisor(true);
        ticket.setArchivedBySupervisorAt(OffsetDateTime.now());
        ticketRepository.save(ticket);
    }

    @Transactional
    public void hideComplaintForRenter(Long complaintId, Long renterId) {
        SupportComplaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found: " + complaintId));
        if (!complaint.getRenter().getId().equals(renterId)) {
            throw new AccessDeniedException("You can only remove your own complaints.");
        }
        complaint.setHiddenByRenter(true);
        complaint.setHiddenByRenterAt(OffsetDateTime.now());
        complaintRepository.save(complaint);
    }

    @Transactional
    public void archiveComplaintForSupervisor(Long complaintId, Long supervisorId) {
        SupportComplaint complaint = complaintRepository.findById(complaintId)
                .orElseThrow(() -> new EntityNotFoundException("Complaint not found: " + complaintId));
        User user = userRepository.findById(supervisorId).orElseThrow();
        if (!isStaffUser(user)) {
            throw new AccessDeniedException("Only supervisors can archive complaints.");
        }
        complaint.setArchivedBySupervisor(true);
        complaint.setArchivedBySupervisorAt(OffsetDateTime.now());
        complaintRepository.save(complaint);
    }

    // ==========================================
    // ADMIN GLOBAL SUPPORT RECORDS
    // ==========================================

    @Transactional(readOnly = true)
    public List<SupportTicketDto> getAllAdminTickets() {
        return ticketRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<SupportComplaintDto> getAllAdminComplaints() {
        return complaintRepository.findAllByOrderByCreatedAtDesc()
                .stream()
                .map(this::toComplaintDto)
                .collect(Collectors.toList());
    }

    public TicketNoteDto toNoteDto(TicketNote n) {
        return new TicketNoteDto(
                n.getId(),
                n.getTicket().getId(),
                n.getAuthor().getId(),
                n.getAuthor().getName(),
                n.getNoteText(),
                n.getIsInternal(),
                n.getCreatedAt()
        );
    }

    public SupportMessageDto toMessageDto(SupportMessage m) {
        return new SupportMessageDto(
                m.getId(),
                m.getTicket().getId(),
                m.getSender().getId(),
                m.getSender().getName(),
                m.getSenderRole(),
                m.getMessageText(),
                m.getClientMessageId(),
                m.getIsRead(),
                m.getCreatedAt()
        );
    }

    public TicketEscalationDto toEscalationDto(TicketEscalation e) {
        return new TicketEscalationDto(
                e.getId(),
                e.getTicket().getId(),
                e.getTicket().getTicketNumber(),
                e.getTicket().getSubject(),
                e.getEscalatedBy().getId(),
                e.getEscalatedBy().getName(),
                e.getSupervisor() != null ? e.getSupervisor().getId() : null,
                e.getSupervisor() != null ? e.getSupervisor().getName() : null,
                e.getReason(),
                e.getPriority(),
                e.getStatus(),
                e.getSupervisorNotes(),
                e.getCreatedAt(),
                e.getResolvedAt()
        );
    }

    public SupportRatingDto toRatingDto(SupportRating r) {
        return new SupportRatingDto(
                r.getId(),
                r.getTicket().getId(),
                r.getRenter().getId(),
                r.getRenter().getName(),
                r.getAgent() != null ? r.getAgent().getId() : null,
                r.getAgent() != null ? r.getAgent().getName() : null,
                r.getScore(),
                r.getFeedback(),
                r.getCreatedAt()
        );
    }

    public SupportComplaintDto toComplaintDto(SupportComplaint c) {
        return new SupportComplaintDto(
                c.getId(),
                c.getComplaintReference(),
                c.getRenter().getId(),
                c.getRenter().getName(),
                c.getRenter().getEmail(),
                c.getCategory(),
                c.getTargetType(),
                c.getTargetId(),
                c.getRelatedTicket() != null ? c.getRelatedTicket().getId() : null,
                c.getRelatedTicket() != null ? c.getRelatedTicket().getTicketNumber() : null,
                c.getDescription(),
                c.getStatus(),
                c.getSupervisor() != null ? c.getSupervisor().getId() : null,
                c.getSupervisor() != null ? c.getSupervisor().getName() : null,
                c.getInvestigationNotes(),
                c.getResolutionNotes(),
                c.getRenterVisibleUpdate(),
                c.getHiddenByRenter(),
                c.getArchivedBySupervisor(),
                c.getCreatedAt(),
                c.getResolvedAt()
        );
    }

    public IncidentReportDto toIncidentDto(IncidentReport i) {
        String reportedByRole = i.getReportedBy() != null && !i.getReportedBy().getRoles().isEmpty()
                ? i.getReportedBy().getRoles().iterator().next()
                : "STAFF";

        return new IncidentReportDto(
                i.getId(),
                i.getIncidentReference(),
                i.getIncidentType(),
                i.getReportedBy().getId(),
                i.getReportedBy().getName(),
                reportedByRole,
                i.getSubjectUser() != null ? i.getSubjectUser().getId() : null,
                i.getSubjectUser() != null ? i.getSubjectUser().getName() : null,
                i.getSubjectUser() != null ? i.getSubjectUser().getEmail() : null,
                i.getRelatedTicket() != null ? i.getRelatedTicket().getId() : null,
                i.getRelatedComplaint() != null ? i.getRelatedComplaint().getId() : null,
                i.getSeverity(),
                i.getReason(),
                i.getEvidence(),
                i.getStatus(),
                i.getAdminNotes(),
                i.getAdminAction(),
                i.getCreatedAt(),
                i.getResolvedAt()
        );
    }
}
