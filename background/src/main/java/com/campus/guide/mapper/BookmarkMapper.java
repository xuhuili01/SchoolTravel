package com.campus.guide.mapper;

import com.campus.guide.entity.Bookmark;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface BookmarkMapper {
    int insert(Bookmark bookmark);
    Bookmark selectByUserAndPost(@Param("userId") Long userId, @Param("postId") Long postId);
    List<Bookmark> selectByUserId(@Param("userId") Long userId);
    int delete(@Param("userId") Long userId, @Param("postId") Long postId);
    int countByPostId(@Param("postId") Long postId);
}

