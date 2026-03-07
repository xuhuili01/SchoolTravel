package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.CulturalFeature;
import com.campus.guide.mapper.CulturalFeatureMapper;
import com.github.pagehelper.PageHelper;
import com.github.pagehelper.PageInfo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminCulturalFeatureService {

    private final CulturalFeatureMapper culturalFeatureMapper;

    public AdminCulturalFeatureService(CulturalFeatureMapper culturalFeatureMapper) {
        this.culturalFeatureMapper = culturalFeatureMapper;
    }

    public PageInfo<CulturalFeature> list(String keyword, int page, int size) {
        PageHelper.startPage(page, size);
        List<CulturalFeature> list = culturalFeatureMapper.selectByKeyword(keyword);
        return new PageInfo<>(list);
    }

    public CulturalFeature getById(Long id) {
        CulturalFeature feature = culturalFeatureMapper.selectById(id);
        if (feature == null) {
            throw new BusinessException(404, "文化特色不存在");
        }
        return feature;
    }

    @Transactional
    public CulturalFeature create(CulturalFeature feature) {
        if (feature.getTitle() == null || feature.getTitle().isBlank()) {
            throw new BusinessException(400, "标题不能为空");
        }
        culturalFeatureMapper.insert(feature);
        return feature;
    }

    @Transactional
    public void update(CulturalFeature feature) {
        CulturalFeature existing = culturalFeatureMapper.selectById(feature.getId());
        if (existing == null) {
            throw new BusinessException(404, "文化特色不存在");
        }
        culturalFeatureMapper.update(feature);
    }

    @Transactional
    public void delete(Long id) {
        CulturalFeature existing = culturalFeatureMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "文化特色不存在");
        }
        culturalFeatureMapper.delete(id);
    }
}
