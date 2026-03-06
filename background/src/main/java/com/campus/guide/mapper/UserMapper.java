package com.campus.guide.mapper;

import com.campus.guide.entity.User;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {
    User selectByOpenid(@Param("openid") String openid);
    User selectById(@Param("id") Long id);
    int insert(User user);
    int update(User user);
}

