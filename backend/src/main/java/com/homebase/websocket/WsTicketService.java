package com.homebase.websocket;

import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Base64;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

@Service
@Slf4j
public class WsTicketService {

    public record TicketData(
            Long userId,
            String email,
            List<String> roles,
            Instant expiresAt
    ) {}

    private final SecureRandom secureRandom = new SecureRandom();
    private final ConcurrentHashMap<String, TicketData> ticketStore = new ConcurrentHashMap<>();

    private static final long TICKET_TTL_SECONDS = 60;

    public String generateTicket(Long userId, String email, List<String> roles) {
        byte[] randomBytes = new byte[32]; // 256-bit cryptographically secure ticket
        secureRandom.nextBytes(randomBytes);
        String ticket = Base64.getUrlEncoder().withoutPadding().encodeToString(randomBytes);

        TicketData data = new TicketData(
                userId,
                email,
                roles,
                Instant.now().plusSeconds(TICKET_TTL_SECONDS)
        );

        ticketStore.put(ticket, data);
        purgeExpiredTickets();
        return ticket;
    }

    public TicketData consumeTicket(String ticket) {
        if (ticket == null || ticket.isBlank()) {
            return null;
        }

        // Atomic removal ensures ticket is strictly single-use
        TicketData data = ticketStore.remove(ticket);
        if (data == null) {
            return null;
        }

        if (Instant.now().isAfter(data.expiresAt())) {
            log.warn("Consumed ticket for user {} was expired", data.email());
            return null;
        }

        return data;
    }

    private void purgeExpiredTickets() {
        Instant now = Instant.now();
        ticketStore.entrySet().removeIf(entry -> now.isAfter(entry.getValue().expiresAt()));
    }
}
