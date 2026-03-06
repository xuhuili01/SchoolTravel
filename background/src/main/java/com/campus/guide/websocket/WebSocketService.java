package com.campus.guide.websocket;

import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;

@Slf4j
@Service
public class WebSocketService {

    private final SimpMessagingTemplate messagingTemplate;

    public WebSocketService(SimpMessagingTemplate messagingTemplate) {
        this.messagingTemplate = messagingTemplate;
    }

    /**
     * 发送通知给指定用户
     */
    public void sendNotificationToUser(Long userId, Map<String, Object> message) {
        messagingTemplate.convertAndSend("/queue/notification/" + userId, message);
        log.info("发送通知给用户: {}, 消息: {}", userId, message);
    }

    /**
     * 发送消息给指定用户
     */
    public void sendMessageToUser(Long userId, Map<String, Object> message) {
        messagingTemplate.convertAndSend("/queue/message/" + userId, message);
        log.info("发送消息给用户: {}, 消息: {}", userId, message);
    }

    /**
     * 广播消息
     */
    public void broadcastMessage(Map<String, Object> message) {
        messagingTemplate.convertAndSend("/topic/broadcast", message);
        log.info("广播消息: {}", message);
    }
}

