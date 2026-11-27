package com.homebase.service;

import com.homebase.model.SupportTicket;
import com.homebase.model.User;
import com.homebase.repository.SupportTicketRepository;
import com.homebase.repository.UserRepository;
import com.homebase.websocket.RentWiseWebSocketSessionRegistry;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class SupportSlaMonitor {

    private final SupportTicketRepository ticketRepository;
    private final UserRepository userRepository;
    private final RentWiseWebSocketSessionRegistry sessionRegistry;

    // Check SLA every 60 seconds
    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void monitorSlaBreaches() {
        OffsetDateTime threshold = OffsetDateTime.now().minusMinutes(3); // 3-minute SLA threshold
        List<SupportTicket> breached = ticketRepository.findBreachedSlaTickets(threshold);

        if (!breached.isEmpty()) {
            log.warn("Found {} support tickets breaching the 3-minute SLA", breached.size());
            for (SupportTicket t : breached) {
                t.setEscalatedToSupervisor(true);
                t.setEscalatedAt(OffsetDateTime.now());
                ticketRepository.save(t);

                // Broadcast alert to supervisors
                broadcastToSupervisors(Map.of(
                        "type", "EVT_TICKET_ESCALATED",
                        "payload", Map.of(
                                "ticketId", t.getId(),
                                "ticketNumber", t.getTicketNumber(),
                                "subject", t.getSubject(),
                                "waitedMinutes", 3
                        )
                ));
            }
        }
    }

    private void broadcastToSupervisors(Object payload) {
        List<User> users = userRepository.findAll();
        for (User u : users) {
            if (u.getRoles().contains("ROLE_SUPPORT_SUPERVISOR") || u.getRoles().contains("ROLE_ADMIN")) {
                sessionRegistry.sendToUser(u.getId(), payload);
            }
        }
    }
}
