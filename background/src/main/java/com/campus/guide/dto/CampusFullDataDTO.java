package com.campus.guide.dto;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

/**
 * 校区完整数据DTO（包含分类和点位）
 */
@Data
public class CampusFullDataDTO {
    private Long id;
    private String name;
    private BigDecimal longitude;
    private BigDecimal latitude;
    private String description;
    
    /**
     * 校区边界坐标点列表
     */
    private List<BoundaryPointDTO> range;
    
    /**
     * 默认地点ID [categoryId, siteId]
     */
    private List<Integer> siteId;
    
    /**
     * 是否使用地图图片
     */
    private Boolean isUseMapImg;
    
    /**
     * 地图图片URL
     */
    private String img;
    
    /**
     * 地图图片边界
     */
    private MapBoundsDTO bounds;
    
    /**
     * 分类列表
     */
    private List<CategoryDTO> categoryList;
}
