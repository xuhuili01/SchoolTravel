package com.campus.guide.mapper;

import com.campus.guide.entity.LikeRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface LikeRecordMapper {
    int insert(LikeRecord likeRecord);
    LikeRecord selectByUserAndTarget(@Param("userId") Long userId, @Param("targetType") String targetType, @Param("targetId") Long targetId);
    List<LikeRecord> selectByUserId(@Param("userId") Long userId);
    int delete(@Param("userId") Long userId, @Param("targetType") String targetType, @Param("targetId") Long targetId);
    int countByTarget(@Param("targetType") String targetType, @Param("targetId") Long targetId);
}

