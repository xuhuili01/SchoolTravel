package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class LikeRecord {
    private Long id;
    private Long userId;
    private String targetType;
    private Long targetId;
    private LocalDateTime createTime;
}

