package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PointsExchange {
    private Long id;
    private Long userId;
    private Long rewardId;
    private Integer points;
    private String status;
    private LocalDateTime createTime;
}

