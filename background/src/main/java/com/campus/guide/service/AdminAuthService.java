package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.AdminUser;
import com.campus.guide.mapper.AdminUserMapper;
import com.campus.guide.util.AdminJwtUtil;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;

@Service
public class AdminAuthService {

    private final AdminUserMapper adminUserMapper;
    private final AdminJwtUtil adminJwtUtil;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AdminAuthService(AdminUserMapper adminUserMapper, AdminJwtUtil adminJwtUtil) {
        this.adminUserMapper = adminUserMapper;
        this.adminJwtUtil = adminJwtUtil;
    }

    public Map<String, Object> login(String username, String password) {
        AdminUser admin = adminUserMapper.selectByUsername(username);
        if (admin == null) {
            throw new BusinessException(401, "用户名或密码错误");
        }
        if (admin.getEnabled() != null && !admin.getEnabled()) {
            throw new BusinessException(403, "账号已禁用");
        }
        if (admin.getPasswordHash() == null || !passwordEncoder.matches(password, admin.getPasswordHash())) {
            throw new BusinessException(401, "用户名或密码错误");
        }

        admin.setLastLoginTime(LocalDateTime.now());
        adminUserMapper.update(admin);

        String token = adminJwtUtil.generateToken(admin.getId());
        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("adminId", admin.getId());
        result.put("username", admin.getUsername());
        return result;
    }

    public AdminUser getById(Long adminId) {
        AdminUser admin = adminUserMapper.selectById(adminId);
        if (admin == null) {
            throw new BusinessException(404, "管理员不存在");
        }
        return admin;
    }
}
