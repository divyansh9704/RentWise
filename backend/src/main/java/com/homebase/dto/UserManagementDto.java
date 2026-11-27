package com.homebase.dto;

import java.time.Instant;
import java.util.Set;

public record UserManagementDto(
        Long id,
        String name,
        String email,
        String phone,
        Boolean isActive,
        Set<String> roles,
        Long partnerOrgId,
        String partnerOrgName,
        Instant createdAt
) {}
