package com.campus.guide.mapper;

import com.campus.guide.entity.SchoolHistory;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface SchoolHistoryMapper {
    int insert(SchoolHistory schoolHistory);
    SchoolHistory selectById(@Param("id") Long id);
    List<SchoolHistory> selectAll();
    List<SchoolHistory> selectByKeyword(@Param("keyword") String keyword);
    int update(SchoolHistory schoolHistory);
    int delete(@Param("id") Long id);
}

