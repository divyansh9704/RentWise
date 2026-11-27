package com.homebase.security;

import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.userdetails.User;

import java.time.OffsetDateTime;
import java.util.Collection;

public class CustomUserDetails extends User {

    private final Long id;
    private final OffsetDateTime rolesInvalidatedBefore;

    public CustomUserDetails(Long id, String username, String password, boolean enabled,
                             Collection<? extends GrantedAuthority> authorities,
                             OffsetDateTime rolesInvalidatedBefore) {
        super(username, password, enabled, true, true, true, authorities);
        this.id = id;
        this.rolesInvalidatedBefore = rolesInvalidatedBefore;
    }

    public Long getId() {
        return id;
    }

    public OffsetDateTime getRolesInvalidatedBefore() {
        return rolesInvalidatedBefore;
    }
}
