package com.campus.guide.entity;

import lombok.Data;

import java.time.LocalDateTime;

@Data
public class CulturalFeature {
    private Long id;
    private String title;
    private String content;
    private String icon;
    private String description;
    private String significance;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
