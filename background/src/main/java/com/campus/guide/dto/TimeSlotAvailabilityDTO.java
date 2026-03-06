package com.campus.guide.dto;

import lombok.Data;

/**
 * 时段余量DTO
 */
@Data
public class TimeSlotAvailabilityDTO {
    /**
     * 时段ID
     */
    private Long id;
    
    /**
     * 时段名称，如：09:00-10:30
     */
    private String timeRange;
    
    /**
     * 总容量
     */
    private Integer capacity;
    
    /**
     * 剩余可预约人数
     */
    private Integer remaining;
    
    /**
     * 是否可预约
     */
    private Boolean available;
    
    /**
     * 排序号
     */
    private Integer sortOrder;
}
