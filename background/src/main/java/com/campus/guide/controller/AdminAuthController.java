package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.dto.AdminLoginDTO;
import com.campus.guide.entity.AdminUser;
import com.campus.guide.service.AdminAuthService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin/auth")
public class AdminAuthController {

    private final AdminAuthService adminAuthService;

    public AdminAuthController(AdminAuthService adminAuthService) {
        this.adminAuthService = adminAuthService;
    }

    @PostMapping("/login")
    public Result<Map<String, Object>> login(@Valid @RequestBody AdminLoginDTO dto) {
        Map<String, Object> data = adminAuthService.login(dto.getUsername(), dto.getPassword());
        return Result.success("登录成功", data);
    }

    @GetMapping("/me")
    public Result<AdminUser> me(@RequestHeader(value = "adminId", required = false) Long adminId) {
        requireLogin(adminId);
        AdminUser admin = adminAuthService.getById(adminId);
        admin.setPasswordHash(null);
        return Result.success(admin);
    }

    private void requireLogin(Long adminId) {
        if (adminId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}
