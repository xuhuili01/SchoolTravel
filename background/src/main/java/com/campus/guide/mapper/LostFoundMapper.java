package com.campus.guide.mapper;

import com.campus.guide.entity.LostFound;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface LostFoundMapper {
    int insert(LostFound lostFound);
    LostFound selectById(@Param("id") Long id);
    List<LostFound> selectList(@Param("type") String type, @Param("status") String status, @Param("keyword") String keyword);
    List<LostFound> selectByUserId(@Param("userId") Long userId);
    int update(LostFound lostFound);
    int delete(@Param("id") Long id);
}

