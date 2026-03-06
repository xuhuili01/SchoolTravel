package com.campus.guide.mapper;

import com.campus.guide.entity.CultureSpot;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface CultureSpotMapper {
    int insert(CultureSpot cultureSpot);
    CultureSpot selectById(@Param("id") Long id);
    List<CultureSpot> selectAll();
    int update(CultureSpot cultureSpot);
    int delete(@Param("id") Long id);
}

