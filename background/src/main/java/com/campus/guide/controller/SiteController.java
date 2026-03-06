package com.campus.guide.controller;

import com.campus.guide.common.Result;
import com.campus.guide.entity.Site;
import com.campus.guide.service.SiteService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/site")
public class SiteController {

    @Autowired
    private SiteService siteService;

    @GetMapping("/campus/{campusId}")
    public Result<List<Site>> getSitesByCampus(@PathVariable Long campusId) {
        List<Site> sites = siteService.getSitesByCampusId(campusId);
        return Result.success(sites);
    }

    @GetMapping("/category/{categoryId}")
    public Result<List<Site>> getSitesByCategory(@PathVariable Long categoryId) {
        List<Site> sites = siteService.getSitesByCategoryId(categoryId);
        return Result.success(sites);
    }

    @GetMapping("/search")
    public Result<List<Site>> searchSites(@RequestParam String keyword) {
        List<Site> sites = siteService.searchSites(keyword);
        return Result.success(sites);
    }

    @GetMapping("/{id}")
    public Result<Site> getSite(@PathVariable Long id) {
        Site site = siteService.getSiteById(id);
        return Result.success(site);
    }
}

