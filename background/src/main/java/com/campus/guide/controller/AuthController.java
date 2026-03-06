package com.campus.guide.controller;

import com.campus.guide.common.Result;
import com.campus.guide.dto.WechatLoginDTO;
import com.campus.guide.service.AuthService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private AuthService authService;

    @PostMapping("/wechat/login")
    public Result<Map<String, Object>> wechatLogin(@Valid @RequestBody WechatLoginDTO loginDTO) {
        Map<String, Object> result = authService.wechatLogin(loginDTO);
        return Result.success("登录成功", result);
    }
}

