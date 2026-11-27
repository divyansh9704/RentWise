package com.homebase.websocket;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.ServerHttpRequest;
import org.springframework.http.server.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.WebSocketHandler;
import org.springframework.web.socket.server.HandshakeInterceptor;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class WebSocketHandshakeInterceptor implements HandshakeInterceptor {

    private final WsTicketService wsTicketService;

    @Override
    public boolean beforeHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Map<String, Object> attributes) {

        URI uri = request.getURI();
        String query = uri.getQuery();
        String ticket = null;

        if (query != null) {
            String[] pairs = query.split("&");
            for (String pair : pairs) {
                int idx = pair.indexOf("=");
                if (idx > 0 && "ticket".equalsIgnoreCase(pair.substring(0, idx))) {
                    ticket = pair.substring(idx + 1);
                    break;
                }
            }
        }

        if (ticket == null || ticket.isBlank()) {
            log.warn("WebSocket handshake rejected: missing single-use auth ticket from {}", request.getRemoteAddress());
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        // Atomically validate and consume ticket (single-use)
        WsTicketService.TicketData ticketData = wsTicketService.consumeTicket(ticket);
        if (ticketData == null) {
            log.warn("WebSocket handshake rejected: invalid or expired auth ticket from {}", request.getRemoteAddress());
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            return false;
        }

        // Bind authenticated attributes to WebSocket session
        attributes.put("userId", ticketData.userId());
        attributes.put("email", ticketData.email());
        attributes.put("roles", ticketData.roles());

        log.info("WebSocket handshake authorized for user: {} (id: {})", ticketData.email(), ticketData.userId());
        return true;
    }

    @Override
    public void afterHandshake(
            ServerHttpRequest request,
            ServerHttpResponse response,
            WebSocketHandler wsHandler,
            Exception exception) {
        // No-op after handshake
    }
}
