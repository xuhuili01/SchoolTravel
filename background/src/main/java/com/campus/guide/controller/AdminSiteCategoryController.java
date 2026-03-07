package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.SiteCategory;
import com.campus.guide.service.AdminSiteCategoryService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/admin/site-category")
public class AdminSiteCategoryController {

    private final AdminSiteCategoryService service;

    public AdminSiteCategoryController(AdminSiteCategoryService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public Result<List<SiteCategory>> list() {
        return Result.success(service.listAll());
    }

    @PostMapping("/create")
    public Result<SiteCategory> create(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @RequestBody SiteCategory category) {
        requireLogin(adminId);
        return Result.success("创建成功", service.create(category));
    }

    @PostMapping("/{id}/update")
    public Result<?> update(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id,
            @RequestBody SiteCategory category) {
        requireLogin(adminId);
        category.setId(id);
        service.update(category);
        return Result.success("更新成功");
    }

    @PostMapping("/{id}/delete")
    public Result<?> delete(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id) {
        requireLogin(adminId);
        service.delete(id);
        return Result.success("删除成功");
    }

    private void requireLogin(Long adminId) {
        if (adminId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}
