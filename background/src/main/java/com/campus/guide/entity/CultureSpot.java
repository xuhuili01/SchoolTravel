package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CultureSpot {
    private Long id;
    private String name;
    private String description;
    private String location;
    private String image;
    private String images;
    private String tags;
    private String culturalValue;
    private String bestTime;
    private String features;
    
    /**
     * 人物信息JSON（用于经济学家雕塑长廊等）
     * 格式：[{"name":"马克思","lifespan":"1818-1883",...}]
     */
    private String characters;
    
    private LocalDateTime createTime;
}

