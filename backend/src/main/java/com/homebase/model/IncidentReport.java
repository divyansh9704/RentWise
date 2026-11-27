package com.homebase.model;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.OffsetDateTime;

@Entity
@Table(name = "incident_reports")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class IncidentReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "incident_reference", nullable = false, unique = true, length = 32)
    private String incidentReference;

    @Column(name = "incident_type", nullable = false, length = 50)
    private String incidentType; // CUSTOMER_CONDUCT, STAFF_MISCONDUCT, PARTNER_MISCONDUCT, PLATFORM_AI_FAILURE

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reported_by_id", nullable = false)
    private User reportedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "subject_user_id")
    private User subjectUser;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "related_ticket_id")
    private SupportTicket relatedTicket;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "related_complaint_id")
    private SupportComplaint relatedComplaint;

    @Column(name = "severity", nullable = false, length = 20)
    @Builder.Default
    private String severity = "MEDIUM"; // LOW, MEDIUM, HIGH, CRITICAL

    @Column(name = "reason", nullable = false, columnDefinition = "TEXT")
    private String reason;

    @Column(name = "evidence", columnDefinition = "TEXT")
    private String evidence;

    @Column(name = "status", nullable = false, length = 50)
    @Builder.Default
    private String status = "REPORTED"; // REPORTED, UNDER_ADMIN_REVIEW, ACTION_TAKEN, DISMISSED

    @Column(name = "admin_notes", columnDefinition = "TEXT")
    private String adminNotes;

    @Column(name = "admin_action", length = 50)
    @Builder.Default
    private String adminAction = "NO_ACTION"; // NO_ACTION, INTERNAL_WARNING, FORMAL_ACCOUNT_WARNING, TEMPORARY_RESTRICTION, SUSPENSION, DEACTIVATION

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private OffsetDateTime createdAt;

    @Column(name = "resolved_at")
    private OffsetDateTime resolvedAt;
}
