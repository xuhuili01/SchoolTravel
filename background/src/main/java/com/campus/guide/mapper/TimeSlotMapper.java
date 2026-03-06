package com.campus.guide.mapper;

import com.campus.guide.entity.TimeSlot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface TimeSlotMapper {
    
    /**
     * 查询所有启用的时段，按排序号排序
     */
    @Select("SELECT * FROM time_slot WHERE enabled = 1 ORDER BY sort_order")
    List<TimeSlot> selectAllEnabled();
    
    /**
     * 根据ID查询时段
     */
    @Select("SELECT * FROM time_slot WHERE id = #{id}")
    TimeSlot selectById(@Param("id") Long id);
}
