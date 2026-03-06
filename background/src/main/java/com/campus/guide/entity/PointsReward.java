package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class PointsReward {
    private Long id;
    private String name;
    private Integer points;
    private String description;
    private String image;
    private Integer stock;
    private LocalDateTime createTime;
}

