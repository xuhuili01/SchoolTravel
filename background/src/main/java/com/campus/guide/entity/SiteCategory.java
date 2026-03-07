package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class SiteCategory {
    private Long id;
    private Long campusId;
    private String name;
    private Integer sortOrder;
    private LocalDateTime createTime;
}

