package com.homebase.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.OffsetDateTime;

@Entity
@Table(name = "support_tickets")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SupportTicket {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "ticket_number", nullable = false, unique = true, length = 32)
    private String ticketNumber;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "renter_id", nullable = false)
    private User renter;

    @Column(name = "subject", nullable = false)
    private String subject;

    @Column(name = "category", nullable = false, length = 50)
    private String category;

    @Column(name = "initial_summary", nullable = false, columnDefinition = "TEXT")
    private String initialSummary;

    @Column(name = "ai_transcript", columnDefinition = "TEXT")
    private String aiTranscript;

    @Column(name = "priority", nullable = false, length = 20)
    @Builder.Default
    private String priority = "MEDIUM";

    @Column(name = "status", nullable = false, length = 50)
    @Builder.Default
    private String status = "WAITING_FOR_AGENT";

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "assigned_agent_id")
    private User assignedAgent;

    @Column(name = "escalated_to_supervisor", nullable = false)
    @Builder.Default
    private Boolean escalatedToSupervisor = false;

    @Column(name = "escalated_at")
    private OffsetDateTime escalatedAt;

    @Column(name = "resolved_at")
    private OffsetDateTime resolvedAt;

    @Column(name = "resolution_summary", columnDefinition = "TEXT")
    private String resolutionSummary;

    @Column(name = "idempotency_key", length = 64)
    private String idempotencyKey;

    @Column(name = "satisfaction_score")
    private Integer satisfactionScore;

    @Column(name = "reopened_at")
    private OffsetDateTime reopenedAt;

    @Column(name = "closed_at")
    private OffsetDateTime closedAt;

    @Column(name = "hidden_by_renter", nullable = false)
    @Builder.Default
    private Boolean hiddenByRenter = false;

    @Column(name = "hidden_by_renter_at")
    private OffsetDateTime hiddenByRenterAt;

    @Column(name = "hidden_by_employee", nullable = false)
    @Builder.Default
    private Boolean hiddenByEmployee = false;

    @Column(name = "hidden_by_employee_at")
    private OffsetDateTime hiddenByEmployeeAt;

    @Column(name = "archived_by_supervisor", nullable = false)
    @Builder.Default
    private Boolean archivedBySupervisor = false;

    @Column(name = "archived_by_supervisor_at")
    private OffsetDateTime archivedBySupervisorAt;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private OffsetDateTime updatedAt;
}
