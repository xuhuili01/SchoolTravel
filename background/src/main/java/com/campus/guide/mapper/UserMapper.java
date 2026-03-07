package com.campus.guide.mapper;

import com.campus.guide.entity.User;
import java.util.List;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface UserMapper {
    User selectByOpenid(@Param("openid") String openid);
    User selectById(@Param("id") Long id);

    List<User> selectByCondition(
            @Param("keyword") String keyword
    );

    int insert(User user);
    int update(User user);
    int delete(@Param("id") Long id);
}
