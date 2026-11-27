package com.homebase.dto;

import java.util.List;

public record AuthResponse(String token, String email, String name, List<String> roles) {
    public AuthResponse(String token, String email, String name) {
        this(token, email, name, List.of("ROLE_RENTER"));
    }
}
