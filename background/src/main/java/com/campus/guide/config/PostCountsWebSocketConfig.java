package com.campus.guide.config;

import com.campus.guide.websocket.PostCountsWebSocketHandler;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.EnableWebSocket;
import org.springframework.web.socket.config.annotation.WebSocketConfigurer;
import org.springframework.web.socket.config.annotation.WebSocketHandlerRegistry;

@Configuration
@EnableWebSocket
public class PostCountsWebSocketConfig implements WebSocketConfigurer {

    private final PostCountsWebSocketHandler handler;

    public PostCountsWebSocketConfig(PostCountsWebSocketHandler handler) {
        this.handler = handler;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(handler, "/ws/counts")
                .setAllowedOriginPatterns("*");
    }
}
