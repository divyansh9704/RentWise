package com.homebase.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;

@Entity
@Table(name = "support_complaints")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupportComplaint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "complaint_reference", nullable = false, unique = true, length = 32)
    private String complaintReference;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @Column(name = "category", nullable = false, length = 50)
    private String category; // AGENT_BEHAVIOUR, PROPERTY_SERVICE, AI_COPILOT, INCORRECT_LISTING, TECHNICAL_ISSUE, OTHER

    @Column(name = "target_type", nullable = false, length = 50)
    @Builder.Default
    private String targetType = "SERVICE"; // EMPLOYEE, PARTNER, PLATFORM_AI, PROPERTY, SERVICE

    @Column(name = "target_id", length = 100)
    private String targetId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "related_ticket_id")
    private SupportTicket relatedTicket;

    @Column(name = "description", nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "status", nullable = false, length = 50)
    @Builder.Default
    private String status = "SUBMITTED"; // SUBMITTED, UNDER_REVIEW, ACTION_REQUIRED, ESCALATED_TO_ADMIN, RESOLVED, CLOSED

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "supervisor_id")
    private User supervisor;

    @Column(name = "investigation_notes", columnDefinition = "TEXT")
    private String investigationNotes;

    @Column(name = "resolution_notes", columnDefinition = "TEXT")
    private String resolutionNotes;

    @Column(name = "renter_visible_update", columnDefinition = "TEXT")
    private String renterVisibleUpdate;

    @Column(name = "hidden_by_renter", nullable = false)
    @Builder.Default
    private Boolean hiddenByRenter = false;

    @Column(name = "hidden_by_renter_at")
    private OffsetDateTime hiddenByRenterAt;

    @Column(name = "archived_by_supervisor", nullable = false)
    @Builder.Default
    private Boolean archivedBySupervisor = false;

    @Column(name = "archived_by_supervisor_at")
    private OffsetDateTime archivedBySupervisorAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "resolved_at")
    private OffsetDateTime resolvedAt;
}
