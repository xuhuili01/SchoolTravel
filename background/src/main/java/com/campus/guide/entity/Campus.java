package com.campus.guide.entity;

import lombok.Data;
import java.math.BigDecimal;
import java.time.LocalDateTime;

/**
 * 校区实体
 */
@Data
public class Campus {
    private Long id;
    private String name;
    private BigDecimal longitude;
    private BigDecimal latitude;
    private String description;
    
    /**
     * 校区边界坐标（JSON格式存储多个经纬度点）
     */
    private String boundaryPoints;
    
    /**
     * 默认地点ID
     */
    private Long defaultSiteId;
    
    /**
     * 是否使用自定义地图图片
     */
    private Boolean useMapImage;
    
    /**
     * 自定义地图图片URL
     */
    private String mapImageUrl;
    
    /**
     * 地图图片边界（JSON格式：west, east, south, north）
     */
    private String mapImageBounds;
    
    /**
     * 地图图片透明度 0-1
     */
    private BigDecimal mapImageOpacity;
    
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}
