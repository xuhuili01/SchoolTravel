package com.campus.guide.mapper;

import com.campus.guide.entity.PointsReward;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface PointsRewardMapper {
    List<PointsReward> selectAll();
    PointsReward selectById(@Param("id") Long id);
    int updateStock(@Param("id") Long id, @Param("stock") Integer stock);
}

