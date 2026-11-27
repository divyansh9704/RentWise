package com.homebase.dto;

import com.homebase.model.AuditLog;
import java.util.List;

public record RenterActivityDto(
    Long userId,
    String userName,
    String userEmail,
    List<EnquiryResponse> enquiries,
    List<VisitResponse> visits,
    List<SupportTicketDto> supportTickets,
    List<AuditLog> auditLogs
) {}
