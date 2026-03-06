package com.campus.guide.service;

import com.alibaba.fastjson2.JSON;
import com.alibaba.fastjson2.JSONObject;
import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.dto.WechatLoginDTO;
import com.campus.guide.entity.User;
import com.campus.guide.mapper.UserMapper;
import com.campus.guide.util.JwtUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Service
public class AuthService {

    private final UserMapper userMapper;
    private final JwtUtil jwtUtil;
    private final RestTemplate restTemplate;

    @Value("${wechat.appId}")
    private String appId;

    @Value("${wechat.appSecret}")
    private String secret;

    public AuthService(UserMapper userMapper, JwtUtil jwtUtil) {
        this.userMapper = userMapper;
        this.jwtUtil = jwtUtil;
        this.restTemplate = new RestTemplate();
    }

    public Map<String, Object> wechatLogin(WechatLoginDTO loginDTO) {
        // 通过code获取openid
        String openid = getOpenidByCode(loginDTO.getCode());

        // 查询或创建用户
        User user = userMapper.selectByOpenid(openid);
        if (user == null) {
            user = new User();
            user.setOpenid(openid);
            user.setNickname(loginDTO.getNickname());
            user.setAvatarUrl(loginDTO.getAvatarUrl());
            userMapper.insert(user);
        } else {
            // 更新用户信息（如果提供了新的昵称或头像）
            boolean needUpdate = false;
            if (loginDTO.getNickname() != null && !loginDTO.getNickname().isEmpty()) {
                user.setNickname(loginDTO.getNickname());
                needUpdate = true;
            }
            if (loginDTO.getAvatarUrl() != null && !loginDTO.getAvatarUrl().isEmpty()) {
                user.setAvatarUrl(loginDTO.getAvatarUrl());
                needUpdate = true;
            }
            if (needUpdate) {
                userMapper.update(user);
            }
        }

        // 生成token
        String token = jwtUtil.generateToken(user.getId());

        Map<String, Object> result = new HashMap<>();
        result.put("token", token);
        result.put("userId", user.getId());
        result.put("nickname", user.getNickname());
        result.put("avatarUrl", user.getAvatarUrl());
        return result;
    }

    private String getOpenidByCode(String code) {
        if (appId == null || appId.isBlank()) {
            throw new BusinessException("微信登录配置缺失: wechat.appId / WECHAT_APPID 未设置");
        }
        if (secret == null || secret.isBlank()) {
            throw new BusinessException("微信登录配置缺失: wechat.appSecret / WECHAT_SECRET 未设置");
        }

        String url = String.format(
                "https://api.weixin.qq.com/sns/jscode2session?appid=%s&secret=%s&js_code=%s&grant_type=authorization_code",
                appId, secret, code);

        log.info("微信登录请求URL: {}", url.replace(secret, "****"));
        log.info("微信登录code: {}", code);

        try {
            ResponseEntity<String> response = restTemplate.getForEntity(url, String.class);
            String responseBody = response.getBody();
            log.info("微信登录响应: {}", responseBody);

            JSONObject jsonObject = JSON.parseObject(responseBody);

            if (jsonObject.containsKey("errcode")) {
                String errMsg = jsonObject.getString("errmsg");
                log.error("微信登录失败 - errcode: {}, errmsg: {}",
                        jsonObject.getString("errcode"), errMsg);
                throw new BusinessException("微信登录失败: " + errMsg);
            }

            String openid = jsonObject.getString("openid");
            log.info("获取openid成功: {}", openid);
            return openid;
        } catch (BusinessException e) {
            throw e;
        } catch (Exception e) {
            log.error("获取openid失败", e);
            throw new BusinessException("获取openid失败: " + e.getMessage());
        }
    }

    public User getUserById(Long userId) {
        return userMapper.selectById(userId);
    }
}
