package com.campus.guide.service;

import com.campus.guide.common.Constants;
import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.PointsExchange;
import com.campus.guide.entity.PointsRecord;
import com.campus.guide.entity.PointsReward;
import com.campus.guide.mapper.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@Service
public class PointsService {

    private final PointsRecordMapper pointsRecordMapper;
    private final PointsRewardMapper pointsRewardMapper;
    private final PointsExchangeMapper pointsExchangeMapper;

    public PointsService(PointsRecordMapper pointsRecordMapper,
                        PointsRewardMapper pointsRewardMapper,
                        PointsExchangeMapper pointsExchangeMapper) {
        this.pointsRecordMapper = pointsRecordMapper;
        this.pointsRewardMapper = pointsRewardMapper;
        this.pointsExchangeMapper = pointsExchangeMapper;
    }

    @Transactional
    public void addPoints(Long userId, String actionType, Integer points, String description) {
        PointsRecord record = new PointsRecord();
        record.setUserId(userId);
        record.setActionType(actionType);
        record.setPoints(points);
        record.setDescription(description);
        pointsRecordMapper.insert(record);
    }

    public boolean signIn(Long userId) {
        // 检查今天是否已签到
        List<PointsRecord> todayRecords = pointsRecordMapper.selectByUserId(userId);
        LocalDate today = LocalDate.now();
        
        boolean hasSignedToday = todayRecords.stream()
            .anyMatch(record -> record.getActionType().equals(Constants.POINTS_ACTION_SIGN_IN)
                && record.getCreateTime().toLocalDate().equals(today));
        
        if (hasSignedToday) {
            return false;
        }
        
        addPoints(userId, Constants.POINTS_ACTION_SIGN_IN, Constants.POINTS_SIGN_IN, "每日签到");
        return true;
    }

    public Integer getUserPoints(Long userId) {
        return pointsRecordMapper.sumPointsByUserId(userId);
    }

    public List<PointsRecord> getPointsRecords(Long userId) {
        return pointsRecordMapper.selectByUserId(userId);
    }

    public List<PointsReward> getRewards() {
        return pointsRewardMapper.selectAll();
    }

    @Transactional
    public PointsExchange exchangeReward(Long userId, Long rewardId) {
        PointsReward reward = pointsRewardMapper.selectById(rewardId);
        if (reward == null) {
            throw new BusinessException("奖励不存在");
        }
        
        if (reward.getStock() <= 0) {
            throw new BusinessException("奖励已兑换完");
        }
        
        Integer userPoints = getUserPoints(userId);
        if (userPoints < reward.getPoints()) {
            throw new BusinessException("积分不足");
        }
        
        // 扣除积分
        addPoints(userId, "积分兑换", -reward.getPoints(), "兑换" + reward.getName());
        
        // 更新库存
        pointsRewardMapper.updateStock(rewardId, reward.getStock() - 1);
        
        // 创建兑换记录
        PointsExchange exchange = new PointsExchange();
        exchange.setUserId(userId);
        exchange.setRewardId(rewardId);
        exchange.setPoints(reward.getPoints());
        exchange.setStatus("待处理");
        pointsExchangeMapper.insert(exchange);
        
        return exchange;
    }

    public List<PointsExchange> getExchangeRecords(Long userId) {
        return pointsExchangeMapper.selectByUserId(userId);
    }
}

