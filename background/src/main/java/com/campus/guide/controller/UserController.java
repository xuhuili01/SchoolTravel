package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.dto.UserProfileDTO;
import com.campus.guide.dto.UserProfileUpdateDTO;
import com.campus.guide.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/user")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/profile")
    public Result<UserProfileDTO> getProfile(@RequestHeader(value = "userId", required = false) Long userId) {
        if (userId == null) {
            throw new BusinessException(401, "未登录");
        }
        return Result.success(userService.getProfile(userId));
    }

    @PutMapping("/profile")
    public Result<UserProfileDTO> updateProfile(
            @RequestHeader(value = "userId", required = false) Long userId,
            @Valid @RequestBody UserProfileUpdateDTO updateDTO
    ) {
        if (userId == null) {
            throw new BusinessException(401, "未登录");
        }
        UserProfileDTO updated = userService.updateProfile(userId, updateDTO);
        return Result.success("更新成功", updated);
    }
}
