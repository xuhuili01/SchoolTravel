package com.campus.guide.mapper;

import com.campus.guide.dto.CommentDTO;
import com.campus.guide.entity.Comment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.util.List;

@Mapper
public interface CommentMapper {
    int insert(Comment comment);
    Comment selectById(@Param("id") Long id);
    List<Comment> selectByPostId(@Param("postId") Long postId);
    List<CommentDTO> selectDTOByPostId(@Param("postId") Long postId);
    List<Comment> selectByUserId(@Param("userId") Long userId);
    List<Comment> selectByParentId(@Param("parentId") Long parentId);
    int delete(@Param("id") Long id);
}

