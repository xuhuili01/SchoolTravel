package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.SiteCategory;
import com.campus.guide.mapper.SiteCategoryMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminSiteCategoryService {

    private final SiteCategoryMapper siteCategoryMapper;

    public AdminSiteCategoryService(SiteCategoryMapper siteCategoryMapper) {
        this.siteCategoryMapper = siteCategoryMapper;
    }

    public List<SiteCategory> listAll() {
        return siteCategoryMapper.selectAll();
    }

    @Transactional
    public SiteCategory create(SiteCategory category) {
        if (category.getName() == null || category.getName().isBlank()) {
            throw new BusinessException(400, "分类名称不能为空");
        }
        if (category.getCampusId() == null) {
            throw new BusinessException(400, "校区ID不能为空");
        }
        siteCategoryMapper.insert(category);
        return category;
    }

    @Transactional
    public void update(SiteCategory category) {
        SiteCategory existing = siteCategoryMapper.selectById(category.getId());
        if (existing == null) {
            throw new BusinessException(404, "分类不存在");
        }
        siteCategoryMapper.update(category);
    }

    @Transactional
    public void delete(Long id) {
        SiteCategory existing = siteCategoryMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "分类不存在");
        }
        siteCategoryMapper.delete(id);
    }
}
