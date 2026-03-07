package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.SchoolHistory;
import com.campus.guide.mapper.SchoolHistoryMapper;
import com.github.pagehelper.PageHelper;
import com.github.pagehelper.PageInfo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminSchoolHistoryService {

    private final SchoolHistoryMapper schoolHistoryMapper;

    public AdminSchoolHistoryService(SchoolHistoryMapper schoolHistoryMapper) {
        this.schoolHistoryMapper = schoolHistoryMapper;
    }

    public PageInfo<SchoolHistory> list(String keyword, int page, int size) {
        PageHelper.startPage(page, size);
        return new PageInfo<>(schoolHistoryMapper.selectByKeyword(keyword));
    }

    public SchoolHistory getById(Long id) {
        SchoolHistory history = schoolHistoryMapper.selectById(id);
        if (history == null) {
            throw new BusinessException(404, "校史记录不存在");
        }
        return history;
    }

    @Transactional
    public SchoolHistory create(SchoolHistory history) {
        if (history.getTitle() == null || history.getTitle().isBlank()) {
            throw new BusinessException(400, "标题不能为空");
        }
        schoolHistoryMapper.insert(history);
        return history;
    }

    @Transactional
    public void update(SchoolHistory history) {
        SchoolHistory existing = schoolHistoryMapper.selectById(history.getId());
        if (existing == null) {
            throw new BusinessException(404, "校史记录不存在");
        }
        schoolHistoryMapper.update(history);
    }

    @Transactional
    public void delete(Long id) {
        SchoolHistory existing = schoolHistoryMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "校史记录不存在");
        }
        schoolHistoryMapper.delete(id);
    }
}
