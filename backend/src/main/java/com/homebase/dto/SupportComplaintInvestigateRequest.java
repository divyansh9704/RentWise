package com.homebase.dto;

public record SupportComplaintInvestigateRequest(
    String investigationNotes,
    String status,
    String renterVisibleUpdate
) {
    public SupportComplaintInvestigateRequest(String investigationNotes, String status) {
        this(investigationNotes, status, null);
    }
}
