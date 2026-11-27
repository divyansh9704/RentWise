package com.homebase.controller;

import com.homebase.security.CustomUserDetails;
import com.homebase.websocket.WsTicketService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "WebSocket Ticket", description = "Single-use short-lived authentication ticket for WebSocket handshakes")
public class WsTicketController {

    private final WsTicketService wsTicketService;

    @PostMapping("/ws-ticket")
    @Operation(summary = "Obtain single-use 256-bit cryptographically secure ticket for WebSocket connection")
    public ResponseEntity<Map<String, Object>> getWsTicket(@AuthenticationPrincipal CustomUserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        }

        List<String> roles = userDetails.getAuthorities().stream()
                .map(GrantedAuthority::getAuthority)
                .collect(Collectors.toList());

        String ticket = wsTicketService.generateTicket(userDetails.getId(), userDetails.getUsername(), roles);

        return ResponseEntity.ok(Map.of(
                "ticket", ticket,
                "expiresIn", 60,
                "userId", userDetails.getId()
        ));
    }
}
