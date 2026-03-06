package com.campus.guide.websocket;

import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;

import java.util.Map;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Component
public class PostCountsWebSocketHandler extends TextWebSocketHandler {

    private final ObjectMapper objectMapper;
    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();

    public PostCountsWebSocketHandler(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(session);
        log.info("PostCounts WS connected: {}", session.getId());
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
        log.info("PostCounts WS disconnected: {}, status={}", session.getId(), status);
    }

    public void broadcast(Map<String, Object> payload) {
        if (sessions.isEmpty()) {
            return;
        }

        final String json;
        try {
            json = objectMapper.writeValueAsString(payload);
        } catch (Exception e) {
            log.warn("Serialize ws payload failed: {}", payload, e);
            return;
        }

        TextMessage message = new TextMessage(json);
        sessions.removeIf(session -> {
            try {
                if (!session.isOpen()) {
                    return true;
                }
                session.sendMessage(message);
                return false;
            } catch (Exception e) {
                log.warn("Send ws message failed: session={}", session.getId(), e);
                return true;
            }
        });
    }
}
