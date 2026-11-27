package com.homebase.service;

import com.homebase.dto.AuthRequest;
import com.homebase.dto.AuthResponse;
import com.homebase.dto.RegisterRequest;
import com.homebase.model.User;
import com.homebase.repository.UserRepository;
import com.homebase.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.DisabledException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmail(request.email())) {
            throw new IllegalArgumentException("Email already registered: " + request.email());
        }

        User user = User.builder()
                .name(request.name())
                .email(request.email())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role("ROLE_RENTER")
                .isActive(true)
                .roles(new HashSet<>(List.of("ROLE_RENTER")))
                .build();

        userRepository.save(user);
        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getEmail(), user.getName(), new ArrayList<>(user.getRoles()));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.email())
                .orElseThrow(() -> new BadCredentialsException("Invalid credentials"));

        if (!passwordEncoder.matches(request.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("Invalid credentials");
        }

        if (user.getIsActive() != null && !user.getIsActive()) {
            throw new DisabledException("Account is suspended. Please contact platform support.");
        }

        List<String> roles = user.getRoles() != null && !user.getRoles().isEmpty()
                ? new ArrayList<>(user.getRoles())
                : List.of("ROLE_RENTER");

        String token = jwtUtil.generateToken(user.getEmail());
        return new AuthResponse(token, user.getEmail(), user.getName(), roles);
    }
}
