package com.campus.guide.service;

import com.campus.guide.common.Constants;
import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.LostFound;
import com.campus.guide.mapper.LostFoundMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Slf4j
@Service
public class LostFoundService {

    private final LostFoundMapper lostFoundMapper;

    public LostFoundService(LostFoundMapper lostFoundMapper) {
        this.lostFoundMapper = lostFoundMapper;
    }

    @Transactional
    public LostFound createLostFound(LostFound lostFound) {
        if (lostFound.getStatus() == null) {
            lostFound.setStatus(Constants.LOST_FOUND_STATUS_LOST);
        }
        lostFoundMapper.insert(lostFound);
        return lostFound;
    }

    public List<LostFound> getLostFoundList(String type, String status, String keyword) {
        return lostFoundMapper.selectList(type, status, keyword);
    }

    public LostFound getLostFoundById(Long id) {
        return lostFoundMapper.selectById(id);
    }

    public List<LostFound> getLostFoundByUserId(Long userId) {
        return lostFoundMapper.selectByUserId(userId);
    }

    @Transactional
    public void updateLostFound(Long userId, LostFound lostFound) {
        LostFound existing = lostFoundMapper.selectById(lostFound.getId());
        if (existing == null) {
            throw new BusinessException(404, "记录不存在");
        }
        if (!existing.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权限修改此记录");
        }
        lostFoundMapper.update(lostFound);
    }

    @Transactional
    public void deleteLostFound(Long userId, Long id) {
        LostFound existing = lostFoundMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "记录不存在");
        }
        if (!existing.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权限删除此记录");
        }
        lostFoundMapper.delete(id);
    }
}

