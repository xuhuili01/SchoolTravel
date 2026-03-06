package com.campus.guide.mapper;

import com.campus.guide.entity.SiteCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SiteCategoryMapper {
    
    @Select("SELECT * FROM site_category WHERE id = #{id}")
    SiteCategory selectById(@Param("id") Long id);
    
    @Select("SELECT * FROM site_category WHERE campus_id = #{campusId} ORDER BY id")
    List<SiteCategory> selectByCampusId(@Param("campusId") Long campusId);
}
