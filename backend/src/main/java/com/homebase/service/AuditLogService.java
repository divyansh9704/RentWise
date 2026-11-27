package com.homebase.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.homebase.model.AuditLog;
import com.homebase.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AuditLogService {

    private final AuditLogRepository auditLogRepository;
    private final ObjectMapper objectMapper;

    @Transactional
    public AuditLog logAction(Long actorId, String actorEmail, String action,
                              String entityType, String entityId, Map<String, Object> details,
                              String ipAddress) {
        String detailsJson = null;
        if (details != null && !details.isEmpty()) {
            try {
                detailsJson = objectMapper.writeValueAsString(details);
            } catch (Exception e) {
                log.warn("Failed to serialize audit log details for action {}: {}", action, e.getMessage());
                detailsJson = "{}";
            }
        }

        AuditLog logEntry = AuditLog.builder()
                .actorId(actorId)
                .actorEmail(actorEmail != null ? actorEmail : "system")
                .action(action)
                .entityType(entityType)
                .entityId(entityId)
                .details(detailsJson)
                .ipAddress(ipAddress)
                .build();

        AuditLog saved = auditLogRepository.save(logEntry);
        log.info("AuditLog recorded: action={} entity={}:{} actor={}", action, entityType, entityId, actorEmail);
        return saved;
    }

    @Transactional(readOnly = true)
    public Page<AuditLog> getLogs(Pageable pageable) {
        return auditLogRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
}
