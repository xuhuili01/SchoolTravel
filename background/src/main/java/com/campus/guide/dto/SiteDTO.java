package com.campus.guide.dto;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 地点点位DTO
 */
@Data
public class SiteDTO {
    private Long id;
    private String name;
    private String aliases;
    private String img;
    private String desc;
    private BigDecimal latitude;
    private BigDecimal longitude;
}
