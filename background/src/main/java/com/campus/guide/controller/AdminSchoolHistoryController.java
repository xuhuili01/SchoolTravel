package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.SchoolHistory;
import com.campus.guide.service.AdminSchoolHistoryService;
import com.github.pagehelper.PageInfo;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/school-history")
public class AdminSchoolHistoryController {

    private final AdminSchoolHistoryService service;

    public AdminSchoolHistoryController(AdminSchoolHistoryService service) {
        this.service = service;
    }

    @GetMapping("/list")
    public Result<PageInfo<SchoolHistory>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return Result.success(service.list(keyword, page, size));
    }

    @GetMapping("/{id}")
    public Result<SchoolHistory> detail(@PathVariable Long id) {
        return Result.success(service.getById(id));
    }

    @PostMapping("/create")
    public Result<SchoolHistory> create(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @RequestBody SchoolHistory history) {
        requireLogin(adminId);
        return Result.success("创建成功", service.create(history));
    }

    @PostMapping("/{id}/update")
    public Result<?> update(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id,
            @RequestBody SchoolHistory history) {
        requireLogin(adminId);
        history.setId(id);
        service.update(history);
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
