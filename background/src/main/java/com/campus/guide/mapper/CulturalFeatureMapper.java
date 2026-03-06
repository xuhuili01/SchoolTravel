package com.campus.guide.mapper;

import com.campus.guide.entity.CulturalFeature;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

@Mapper
public interface CulturalFeatureMapper {
    CulturalFeature selectById(@Param("id") Long id);

    List<CulturalFeature> selectAll();
}
