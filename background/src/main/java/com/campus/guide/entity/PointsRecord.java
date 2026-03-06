package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PointsRecord {
    private Long id;
    private Long userId;
    private String actionType;
    private Integer points;
    private String description;
    private LocalDateTime createTime;
}

