package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalTime;

/**
 * 预约时段配置实体
 */
@Data
public class TimeSlot {
    private Long id;
    
    /**
     * 时段名称，如：09:00-10:30
     */
    private String timeRange;
    
    /**
     * 开始时间
     */
    private LocalTime startTime;
    
    /**
     * 结束时间
     */
    private LocalTime endTime;
    
    /**
     * 总容量（最大可预约人数）
     */
    private Integer capacity;
    
    /**
     * 时段排序
     */
    private Integer sortOrder;
    
    /**
     * 是否启用
     */
    private Boolean enabled;
}
