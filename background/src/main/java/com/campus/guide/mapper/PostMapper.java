package com.campus.guide.mapper;

import com.campus.guide.entity.Post;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface PostMapper {
    int insert(Post post);
    Post selectById(@Param("id") Long id);
    List<Post> selectList(@Param("type") String type, @Param("userId") Long userId);
    int update(Post post);
    int delete(@Param("id") Long id);
    int incrementLikeCount(@Param("id") Long id);
    int decrementLikeCount(@Param("id") Long id);
    int incrementCommentCount(@Param("id") Long id);
    int incrementViewCount(@Param("id") Long id);
}

