package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.Site;
import com.campus.guide.mapper.SiteMapper;
import com.github.pagehelper.PageHelper;
import com.github.pagehelper.PageInfo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AdminSiteService {

    private final SiteMapper siteMapper;

    public AdminSiteService(SiteMapper siteMapper) {
        this.siteMapper = siteMapper;
    }

    public PageInfo<Site> list(Long campusId, Long categoryId, String keyword, int page, int size) {
        PageHelper.startPage(page, size);
        return new PageInfo<>(siteMapper.selectByCondition(campusId, categoryId, keyword));
    }

    public Site getById(Long id) {
        Site site = siteMapper.selectById(id);
        if (site == null) {
            throw new BusinessException(404, "地点不存在");
        }
        return site;
    }

    @Transactional
    public Site create(Site site) {
        validate(site);
        siteMapper.insert(site);
        return site;
    }

    @Transactional
    public void update(Site site) {
        Site existing = siteMapper.selectById(site.getId());
        if (existing == null) {
            throw new BusinessException(404, "地点不存在");
        }
        siteMapper.update(site);
    }

    @Transactional
    public void delete(Long id) {
        Site existing = siteMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "地点不存在");
        }
        siteMapper.delete(id);
    }

    private void validate(Site site) {
        if (site.getName() == null || site.getName().isBlank()) {
            throw new BusinessException(400, "地点名称不能为空");
        }
        if (site.getCampusId() == null) {
            throw new BusinessException(400, "校区ID不能为空");
        }
        if (site.getCategoryId() == null) {
            throw new BusinessException(400, "分类ID不能为空");
        }
    }
}
