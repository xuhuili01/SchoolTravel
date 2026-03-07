package com.campus.guide.mapper;

import com.campus.guide.entity.Site;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface SiteMapper {
    int insert(Site site);
    Site selectById(@Param("id") Long id);
    List<Site> selectByCampusId(@Param("campusId") Long campusId);
    List<Site> selectByCategoryId(@Param("categoryId") Long categoryId);
    List<Site> search(@Param("keyword") String keyword);
    List<Site> selectByCondition(@Param("campusId") Long campusId, @Param("categoryId") Long categoryId, @Param("keyword") String keyword);
    int update(Site site);
    int delete(@Param("id") Long id);
}

