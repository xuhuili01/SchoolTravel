package com.campus.guide.dto;

import lombok.Data;
import java.util.List;

/**
 * 地点分类DTO（包含点位列表）
 */
@Data
public class CategoryDTO {
    private Long id;
    private String name;
    private List<SiteDTO> list;
}
