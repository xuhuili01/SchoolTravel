package com.campus.guide.mapper;

import com.campus.guide.entity.Campus;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface CampusMapper {
    
    @Select("SELECT * FROM campus WHERE id = #{id}")
    Campus selectById(@Param("id") Long id);
    
    @Select("SELECT * FROM campus ORDER BY id")
    List<Campus> selectAll();
}
