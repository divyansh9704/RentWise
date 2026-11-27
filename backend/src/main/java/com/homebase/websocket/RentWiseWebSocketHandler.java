package com.homebase.websocket;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.homebase.service.ChatService;
import com.homebase.service.SupportTicketService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.io.IOException;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class RentWiseWebSocketHandler extends TextWebSocketHandler {

    private final RentWiseWebSocketSessionRegistry sessionRegistry;
    private final ChatService chatService;
    private final SupportTicketService supportTicketService;
    private final ObjectMapper objectMapper;

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        Long userId = (Long) session.getAttributes().get("userId");
        if (userId != null) {
            sessionRegistry.registerSession(userId, session);
            try {
                Map<String, Object> ack = Map.of(
                        "type", "EVT_CONNECTED",
                        "payload", Map.of(
                                "userId", userId,
                                "email", session.getAttributes().get("email"),
                                "sessionId", session.getId()
                        )
                );
                session.sendMessage(new TextMessage(objectMapper.writeValueAsString(ack)));
            } catch (IOException e) {
                log.error("Failed to send EVT_CONNECTED to session {}: {}", session.getId(), e.getMessage());
            }
        } else {
            log.warn("WebSocket connected without authenticated userId attribute, closing session: {}", session.getId());
            try {
                session.close(CloseStatus.NOT_ACCEPTABLE);
            } catch (IOException ignored) {}
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        Long userId = (Long) session.getAttributes().get("userId");
        if (userId == null) return;

        try {
            JsonNode root = objectMapper.readTree(message.getPayload());
            String action = root.has("action") ? root.get("action").asText() : "";

            switch (action) {
                // Property Listing Chat (Renter <-> Partner)
                case "CMD_SEND_MESSAGE" -> {
                    String conversationId = root.get("conversationId").asText();
                    String text = root.get("text").asText();
                    if (conversationId != null && text != null && !text.isBlank()) {
                        chatService.saveAndBroadcastMessage(conversationId, userId, text);
                    }
                }
                case "CMD_MARK_READ" -> {
                    String conversationId = root.get("conversationId").asText();
                    if (conversationId != null) {
                        chatService.markAsRead(conversationId, userId);
                    }
                }

                // Support Desk Live Chat (Renter <-> Support Agent)
                case "CMD_SUPPORT_MESSAGE" -> {
                    Long ticketId = root.get("ticketId").asLong();
                    String text = root.get("text").asText();
                    String clientMessageId = root.has("clientMessageId") ? root.get("clientMessageId").asText() : null;
                    if (ticketId != null && text != null && !text.isBlank()) {
                        supportTicketService.saveAndBroadcastSupportMessage(ticketId, userId, text, clientMessageId);
                    }
                }
                case "CMD_SUPPORT_MARK_READ" -> {
                    Long ticketId = root.get("ticketId").asLong();
                    if (ticketId != null) {
                        supportTicketService.markMessagesRead(ticketId, userId);
                    }
                }
                case "CMD_SUPPORT_TYPING" -> {
                    Long ticketId = root.get("ticketId").asLong();
                    boolean isTyping = root.has("isTyping") && root.get("isTyping").asBoolean();
                    try {
                        var ticket = supportTicketService.getTicketById(ticketId, userId);
                        if (!"RESOLVED".equalsIgnoreCase(ticket.status()) && !"CLOSED".equalsIgnoreCase(ticket.status()) && !"ESCALATED".equalsIgnoreCase(ticket.status())) {
                            Map<String, Object> typingEvent = Map.of(
                                    "type", "EVT_SUPPORT_TYPING",
                                    "payload", Map.of("ticketId", ticketId, "userId", userId, "isTyping", isTyping)
                            );
                            if (userId.equals(ticket.renterId()) && ticket.assignedAgentId() != null) {
                                sessionRegistry.sendToUser(ticket.assignedAgentId(), typingEvent);
                            } else if (!userId.equals(ticket.renterId()) && ticket.assignedAgentId() != null && ticket.assignedAgentId().equals(userId)) {
                                sessionRegistry.sendToUser(ticket.renterId(), typingEvent);
                            }
                        }
                    } catch (Exception ignored) {}
                }

                // Heartbeat / ping
                case "CMD_PING" -> {
                    session.sendMessage(new TextMessage(objectMapper.writeValueAsString(Map.of("type", "PONG"))));
                }
                default -> log.debug("Unknown WebSocket command received: {}", action);
            }
        } catch (Exception e) {
            log.error("Failed to process WebSocket incoming message for user {}: {}", userId, e.getMessage());
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        Long userId = (Long) session.getAttributes().get("userId");
        if (userId != null) {
            sessionRegistry.unregisterSession(userId, session.getId());
        }
    }
}
