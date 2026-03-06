package com.campus.guide.mapper;

import com.campus.guide.entity.PointsRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface PointsRecordMapper {
    int insert(PointsRecord pointsRecord);
    List<PointsRecord> selectByUserId(@Param("userId") Long userId);
    Integer sumPointsByUserId(@Param("userId") Long userId);
}

