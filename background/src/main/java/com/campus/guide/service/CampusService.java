package com.campus.guide.service;

import com.campus.guide.dto.*;
import com.campus.guide.entity.Campus;
import com.campus.guide.entity.Site;
import com.campus.guide.entity.SiteCategory;
import com.campus.guide.mapper.CampusMapper;
import com.campus.guide.mapper.SiteCategoryMapper;
import com.campus.guide.mapper.SiteMapper;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
public class CampusService {

    private final CampusMapper campusMapper;
    private final SiteCategoryMapper siteCategoryMapper;
    private final SiteMapper siteMapper;
    private final ObjectMapper objectMapper;

    public CampusService(CampusMapper campusMapper, SiteCategoryMapper siteCategoryMapper,
                       SiteMapper siteMapper, ObjectMapper objectMapper) {
        this.campusMapper = campusMapper;
        this.siteCategoryMapper = siteCategoryMapper;
        this.siteMapper = siteMapper;
        this.objectMapper = objectMapper;
    }

    /**
     * 获取所有校区的完整数据（包含分类和点位）
     */
    public List<CampusFullDataDTO> getAllCampusFullData() {
        List<Campus> campuses = campusMapper.selectAll();
        List<CampusFullDataDTO> result = new ArrayList<>();

        for (Campus campus : campuses) {
            CampusFullDataDTO dto = convertToFullDataDTO(campus);
            result.add(dto);
        }

        return result;
    }

    /**
     * 获取指定校区的完整数据
     */
    public CampusFullDataDTO getCampusFullData(Long campusId) {
        Campus campus = campusMapper.selectById(campusId);
        if (campus == null) {
            return null;
        }
        return convertToFullDataDTO(campus);
    }

    private CampusFullDataDTO convertToFullDataDTO(Campus campus) {
        CampusFullDataDTO dto = new CampusFullDataDTO();
        dto.setId(campus.getId());
        dto.setName(campus.getName());
        dto.setLongitude(campus.getLongitude());
        dto.setLatitude(campus.getLatitude());
        dto.setDescription(campus.getDescription());

        // 解析边界坐标点
        dto.setRange(parseBoundaryPoints(campus.getBoundaryPoints()));

        // 设置默认地点ID（根据数据库 defaultSiteId 动态获取）
        List<Integer> siteId = new ArrayList<>();
        Long defaultSiteId = campus.getDefaultSiteId();
        if (defaultSiteId != null) {
            Site defaultSite = siteMapper.selectById(defaultSiteId);
            if (defaultSite != null) {
                siteId.add(defaultSite.getCategoryId().intValue());
                siteId.add(defaultSite.getId().intValue());
            } else {
                // 回退到默认值（图书馆）
                siteId.add(2);
                siteId.add(1);
            }
        } else {
            // 回退到默认值（图书馆）
            siteId.add(2);
            siteId.add(1);
        }
        dto.setSiteId(siteId);

        // 地图图片设置
        dto.setIsUseMapImg(campus.getUseMapImage() != null ? campus.getUseMapImage() : false);
        dto.setImg(campus.getMapImageUrl());

        // 解析地图边界
        if (campus.getMapImageBounds() != null) {
            dto.setBounds(parseMapBounds(campus.getMapImageBounds(), campus.getMapImageOpacity()));
        }

        // 加载分类和点位数据
        dto.setCategoryList(loadCategories(campus.getId()));

        return dto;
    }

    private List<BoundaryPointDTO> parseBoundaryPoints(String boundaryPointsJson) {
        if (boundaryPointsJson == null || boundaryPointsJson.isBlank()) {
            return new ArrayList<>();
        }
        try {
            return objectMapper.readValue(boundaryPointsJson, new TypeReference<List<BoundaryPointDTO>>() {});
        } catch (JsonProcessingException e) {
            log.error("解析边界坐标失败: {}", e.getMessage());
            return new ArrayList<>();
        }
    }

    private MapBoundsDTO parseMapBounds(String boundsJson, java.math.BigDecimal opacity) {
        MapBoundsDTO bounds = new MapBoundsDTO();
        bounds.setOpacity(opacity != null ? opacity : new java.math.BigDecimal("0.8"));

        if (boundsJson != null && !boundsJson.isBlank()) {
            try {
                java.util.Map<String, Double> map = objectMapper.readValue(boundsJson, new TypeReference<java.util.Map<String, Double>>() {});
                bounds.setWest(new java.math.BigDecimal(map.getOrDefault("west", 0.0)));
                bounds.setEast(new java.math.BigDecimal(map.getOrDefault("east", 0.0)));
                bounds.setSouth(new java.math.BigDecimal(map.getOrDefault("south", 0.0)));
                bounds.setNorth(new java.math.BigDecimal(map.getOrDefault("north", 0.0)));
            } catch (JsonProcessingException e) {
                log.error("解析地图边界失败: {}", e.getMessage());
            }
        }
        return bounds;
    }

    private List<CategoryDTO> loadCategories(Long campusId) {
        List<SiteCategory> categories = siteCategoryMapper.selectByCampusId(campusId);
        List<CategoryDTO> result = new ArrayList<>();

        for (SiteCategory category : categories) {
            CategoryDTO dto = new CategoryDTO();
            dto.setId(category.getId());
            dto.setName(category.getName());
            dto.setList(loadSites(category.getId()));
            result.add(dto);
        }

        return result;
    }

    private List<SiteDTO> loadSites(Long categoryId) {
        List<Site> sites = siteMapper.selectByCategoryId(categoryId);
        List<SiteDTO> result = new ArrayList<>();

        for (Site site : sites) {
            SiteDTO dto = new SiteDTO();
            dto.setId(site.getId());
            dto.setName(site.getName());
            dto.setAliases(site.getAliases());
            dto.setImg(site.getImage());
            dto.setDesc(site.getDescription());
            dto.setLatitude(site.getLatitude());
            dto.setLongitude(site.getLongitude());
            result.add(dto);
        }

        return result;
    }
}
