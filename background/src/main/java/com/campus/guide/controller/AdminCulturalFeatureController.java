package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.CulturalFeature;
import com.campus.guide.service.AdminCulturalFeatureService;
import com.github.pagehelper.PageInfo;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/cultural-feature")
public class AdminCulturalFeatureController {

    private final AdminCulturalFeatureService service;

    public AdminCulturalFeatureController(AdminCulturalFeatureService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public Result<PageInfo<CulturalFeature>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return Result.success(service.list(keyword, page, size));
    }

    @GetMapping("/{id}")
    public Result<CulturalFeature> detail(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @PostMapping("/create")
    public Result<CulturalFeature> create(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @RequestBody CulturalFeature feature) {
        requireLogin(adminId);
        return Result.success("创建成功", service.create(feature));
    }

    @PostMapping("/{id}/update")
    public Result<?> update(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id,
            @RequestBody CulturalFeature feature) {
        requireLogin(adminId);
        feature.setId(id);
        service.update(feature);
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
