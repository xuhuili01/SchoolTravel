package com.campus.guide.mapper;

import com.campus.guide.entity.PointsExchange;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface PointsExchangeMapper {
    int insert(PointsExchange pointsExchange);
    List<PointsExchange> selectByUserId(@Param("userId") Long userId);
}

