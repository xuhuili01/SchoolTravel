package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.User;
import com.campus.guide.service.UserService;
import com.github.pagehelper.PageInfo;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/user")
public class AdminUserController {

    private final UserService userService;

    public AdminUserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/list")
    public Result<PageInfo<User>> list(
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        return Result.success(userService.adminList(keyword, page, size));
    }

    @GetMapping("/{id}")
    public Result<User> detail(@PathVariable Long id) {
        return Result.success(userService.adminGetById(id));
    }

    @PostMapping("/{id}/update")
    public Result<?> update(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id,
            @RequestBody User user
    ) {
        requireLogin(adminId);
        user.setId(id);
        userService.adminUpdate(user);
        return Result.success("更新成功");
    }

    @PostMapping("/{id}/delete")
    public Result<?> delete(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id
    ) {
        requireLogin(adminId);
        userService.adminDelete(id);
        return Result.success("删除成功");
    }

    private void requireLogin(Long adminId) {
        if (adminId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}
