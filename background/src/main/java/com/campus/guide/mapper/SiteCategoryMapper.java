package com.campus.guide.mapper;

import com.campus.guide.entity.SiteCategory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SiteCategoryMapper {
    SiteCategory selectById(@Param("id") Long id);
    List<SiteCategory> selectByCampusId(@Param("campusId") Long campusId);
    List<SiteCategory> selectAll();
    int insert(SiteCategory category);
    int update(SiteCategory category);
    int delete(@Param("id") Long id);
}
