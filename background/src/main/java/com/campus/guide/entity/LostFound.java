package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class LostFound {
    private Long id;
    private Long userId;
    private String type;
    private String title;
    private String description;
    private String location;
    private String contact;
    private String images;
    private String status;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

