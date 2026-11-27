package com.homebase.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;

import java.io.IOException;
import java.util.Collection;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Component
@RequiredArgsConstructor
@Slf4j
public class RentWiseWebSocketSessionRegistry {

    private final ObjectMapper objectMapper;

    // Multi-session registry: userId -> (sessionId -> WebSocketSession)
    private final ConcurrentHashMap<Long, ConcurrentHashMap<String, WebSocketSession>> userSessions = new ConcurrentHashMap<>();

    public void registerSession(Long userId, WebSocketSession session) {
        userSessions.computeIfAbsent(userId, k -> new ConcurrentHashMap<>()).put(session.getId(), session);
        log.info("WebSocket session registered: user={} session={}. Total active sessions for user: {}",
                userId, session.getId(), userSessions.get(userId).size());
    }

    public void unregisterSession(Long userId, String sessionId) {
        ConcurrentHashMap<String, WebSocketSession> sessions = userSessions.get(userId);
        if (sessions != null) {
            sessions.remove(sessionId);
            if (sessions.isEmpty()) {
                userSessions.remove(userId);
            }
            log.info("WebSocket session unregistered: user={} session={}", userId, sessionId);
        }
    }

    public void sendToUser(Long userId, Object eventPayload) {
        ConcurrentHashMap<String, WebSocketSession> sessions = userSessions.get(userId);
        if (sessions == null || sessions.isEmpty()) {
            return;
        }

        try {
            String json = objectMapper.writeValueAsString(eventPayload);
            TextMessage message = new TextMessage(json);

            for (Map.Entry<String, WebSocketSession> entry : sessions.entrySet()) {
                WebSocketSession s = entry.getValue();
                if (s.isOpen()) {
                    synchronized (s) {
                        try {
                            s.sendMessage(message);
                        } catch (IOException e) {
                            log.error("Failed to send WS message to user {} on session {}: {}", userId, s.getId(), e.getMessage());
                        }
                    }
                }
            }
        } catch (Exception e) {
            log.error("Failed to serialize WebSocket event payload for user {}: {}", userId, e.getMessage());
        }
    }

    public void sendToUsers(Collection<Long> userIds, Object eventPayload) {
        if (userIds == null) return;
        for (Long uid : userIds) {
            sendToUser(uid, eventPayload);
        }
    }

    public int getActiveSessionCount(Long userId) {
        ConcurrentHashMap<String, WebSocketSession> sessions = userSessions.get(userId);
        return sessions != null ? sessions.size() : 0;
    }

    public Collection<Long> getConnectedUserIds() {
        return userSessions.keySet();
    }
}
