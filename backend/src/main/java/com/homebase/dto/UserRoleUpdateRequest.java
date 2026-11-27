package com.homebase.dto;

import jakarta.validation.constraints.NotEmpty;
import java.util.Set;

public record UserRoleUpdateRequest(
        @NotEmpty(message = "Roles set cannot be empty")
        Set<String> roles
) {}
