package com.campus.guide.dto;

import lombok.Data;
import java.math.BigDecimal;

/**
 * 地图图片边界DTO
 */
@Data
public class MapBoundsDTO {
    private BigDecimal west;
    private BigDecimal east;
    private BigDecimal south;
    private BigDecimal north;
    private BigDecimal opacity;
}
