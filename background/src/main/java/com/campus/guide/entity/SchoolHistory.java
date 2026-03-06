package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SchoolHistory {
    private Long id;
    private String title;
    private String content;
    private Integer year;
    private String period;
    private String images;
    private String significance;
    private LocalDateTime createTime;
}

