package com.campus.guide.service;

import com.campus.guide.entity.Site;
import com.campus.guide.mapper.SiteMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Slf4j
@Service
public class SiteService {

    private final SiteMapper siteMapper;

    public SiteService(SiteMapper siteMapper) {
        this.siteMapper = siteMapper;
    }

    public List<Site> getSitesByCampusId(Long campusId) {
        return siteMapper.selectByCampusId(campusId);
    }

    public List<Site> getSitesByCategoryId(Long categoryId) {
        return siteMapper.selectByCategoryId(categoryId);
    }

    public List<Site> searchSites(String keyword) {
        return siteMapper.search(keyword);
    }

    public Site getSiteById(Long id) {
        return siteMapper.selectById(id);
    }
}

