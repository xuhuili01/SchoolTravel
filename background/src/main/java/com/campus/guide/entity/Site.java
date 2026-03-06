package com.campus.guide.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class Site {
    private Long id;
    private Long campusId;
    private Long categoryId;
    private String name;
    private String aliases;
    private String description;
    private BigDecimal latitude;
    private BigDecimal longitude;
    private String image;
    private LocalDateTime createTime;
}

