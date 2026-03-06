package com.campus.guide.controller;

import com.campus.guide.common.Result;
import com.campus.guide.entity.CultureSpot;
import com.campus.guide.entity.CulturalFeature;
import com.campus.guide.entity.SchoolHistory;
import com.campus.guide.service.CultureService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/culture")
public class CultureController {

    @Autowired
    private CultureService cultureService;

    @GetMapping("/spots")
    public Result<List<CultureSpot>> getAllSpots() {
        List<CultureSpot> spots = cultureService.getAllCultureSpots();
        return Result.success(spots);
    }

    @GetMapping("/spot/{id}")
    public Result<CultureSpot> getSpot(@PathVariable Long id) {
        CultureSpot spot = cultureService.getCultureSpotById(id);
        return Result.success(spot);
    }

    @GetMapping("/history")
    public Result<List<SchoolHistory>> getAllHistory() {
        List<SchoolHistory> history = cultureService.getAllSchoolHistory();
        return Result.success(history);
    }

    @GetMapping("/history/{id}")
    public Result<SchoolHistory> getHistory(@PathVariable Long id) {
        SchoolHistory history = cultureService.getSchoolHistoryById(id);
        return Result.success(history);
    }

    @GetMapping("/features")
    public Result<List<CulturalFeature>> getAllFeatures() {
        List<CulturalFeature> features = cultureService.getAllCulturalFeatures();
        return Result.success(features);
    }

    @GetMapping("/feature/{id}")
    public Result<CulturalFeature> getFeature(@PathVariable Long id) {
        CulturalFeature feature = cultureService.getCulturalFeatureById(id);
        return Result.success(feature);
    }
}

