package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.PointsExchange;
import com.campus.guide.entity.PointsRecord;
import com.campus.guide.entity.PointsReward;
import com.campus.guide.service.PointsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/points")
public class PointsController {

    @Autowired
    private PointsService pointsService;

    @PostMapping("/sign-in")
    public Result<Map<String, Object>> signIn(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        boolean success = pointsService.signIn(userId);
        Map<String, Object> result = new HashMap<>();
        result.put("success", success);
        if (success) {
            result.put("message", "签到成功");
            result.put("points", pointsService.getUserPoints(userId));
        } else {
            result.put("message", "今日已签到");
        }
        return Result.success(result);
    }

    @GetMapping("/total")
    public Result<Map<String, Integer>> getTotalPoints(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        Integer points = pointsService.getUserPoints(userId);
        Map<String, Integer> result = new HashMap<>();
        result.put("points", points);
        return Result.success(result);
    }

    @GetMapping("/records")
    public Result<List<PointsRecord>> getRecords(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<PointsRecord> records = pointsService.getPointsRecords(userId);
        return Result.success(records);
    }

    @GetMapping("/rewards")
    public Result<List<PointsReward>> getRewards() {
        List<PointsReward> rewards = pointsService.getRewards();
        return Result.success(rewards);
    }

    @PostMapping("/exchange")
    public Result<PointsExchange> exchange(@RequestHeader(value = "userId", required = false) Long userId,
                                          @RequestParam Long rewardId) {
        requireLogin(userId);
        PointsExchange exchange = pointsService.exchangeReward(userId, rewardId);
        return Result.success("兑换成功", exchange);
    }

    @GetMapping("/exchange/records")
    public Result<List<PointsExchange>> getExchangeRecords(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<PointsExchange> records = pointsService.getExchangeRecords(userId);
        return Result.success(records);
    }

    private void requireLogin(Long userId) {
        if (userId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}

