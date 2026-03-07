package com.campus.guide.mapper;

import com.campus.guide.entity.AdminUser;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

@Mapper
public interface AdminUserMapper {
    AdminUser selectById(@Param("id") Long id);

    AdminUser selectByUsername(@Param("username") String username);

    int insert(AdminUser adminUser);

    int update(AdminUser adminUser);

    int countAll();
}
