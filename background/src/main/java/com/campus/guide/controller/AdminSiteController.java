package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.Site;
import com.campus.guide.service.AdminSiteService;
import com.github.pagehelper.PageInfo;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/site")
public class AdminSiteController {

    private final AdminSiteService service;

    public AdminSiteController(AdminSiteService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public Result<PageInfo<Site>> list(
            @RequestParam(required = false) Long campusId,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return Result.success(service.list(campusId, categoryId, keyword, page, size));
    }

    @GetMapping("/{id}")
    public Result<Site> detail(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @PostMapping("/create")
    public Result<Site> create(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @RequestBody Site site) {
        requireLogin(adminId);
        return Result.success("创建成功", service.create(site));
    }

    @PostMapping("/{id}/update")
    public Result<?> update(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id,
            @RequestBody Site site) {
        requireLogin(adminId);
        site.setId(id);
        service.update(site);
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
