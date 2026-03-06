package com.campus.guide.service;

import com.campus.guide.entity.CultureSpot;
import com.campus.guide.entity.CulturalFeature;
import com.campus.guide.entity.SchoolHistory;
import com.campus.guide.mapper.CulturalFeatureMapper;
import com.campus.guide.mapper.CultureSpotMapper;
import com.campus.guide.mapper.SchoolHistoryMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Slf4j
@Service
public class CultureService {

    @Value("${file.server-url:http://localhost:8080/api}")
    private String fileServerUrl;

    private final ObjectMapper objectMapper = new ObjectMapper();

    private final CultureSpotMapper cultureSpotMapper;
    private final SchoolHistoryMapper schoolHistoryMapper;
    private final CulturalFeatureMapper culturalFeatureMapper;

    public CultureService(CultureSpotMapper cultureSpotMapper,
                         SchoolHistoryMapper schoolHistoryMapper,
                         CulturalFeatureMapper culturalFeatureMapper) {
        this.cultureSpotMapper = cultureSpotMapper;
        this.schoolHistoryMapper = schoolHistoryMapper;
        this.culturalFeatureMapper = culturalFeatureMapper;
    }

    public List<CultureSpot> getAllCultureSpots() {
        List<CultureSpot> spots = cultureSpotMapper.selectAll();
        spots.forEach(this::processImageUrls);
        return spots;
    }

    public CultureSpot getCultureSpotById(Long id) {
        CultureSpot spot = cultureSpotMapper.selectById(id);
        if (spot != null) {
            processImageUrls(spot);
        }
        return spot;
    }

    /**
     * 处理景点图片URL，将本地路径转换为完整URL
     */
    private void processImageUrls(CultureSpot spot) {
        // 处理主图
        if (spot.getImage() != null && !spot.getImage().isEmpty()) {
            spot.setImage(convertToFullUrl(spot.getImage()));
        }

        // 处理人物信息中的图片
        if (spot.getCharacters() != null && !spot.getCharacters().isEmpty()) {
            try {
                List<Map<String, Object>> characters = objectMapper.readValue(
                    spot.getCharacters(), new TypeReference<List<Map<String, Object>>>() {}
                );
                for (Map<String, Object> character : characters) {
                    if (character.containsKey("img")) {
                        String img = (String) character.get("img");
                        if (img != null && !img.isEmpty()) {
                            character.put("img", convertToFullUrl(img));
                        }
                    }
                }
                spot.setCharacters(objectMapper.writeValueAsString(characters));
            } catch (Exception e) {
                log.warn("处理人物图片URL失败: {}", e.getMessage());
            }
        }
    }

    /**
     * 将本地图片路径转换为完整URL
     */
    private String convertToFullUrl(String imagePath) {
        if (imagePath == null || imagePath.isEmpty()) {
            return imagePath;
        }
        // 如果已经是完整URL，直接返回
        if (imagePath.startsWith("http://") || imagePath.startsWith("https://")) {
            return imagePath;
        }
        // 确保路径以/开头
        if (!imagePath.startsWith("/")) {
            imagePath = "/" + imagePath;
        }
        return fileServerUrl + imagePath;
    }

    public List<SchoolHistory> getAllSchoolHistory() {
        List<SchoolHistory> historyList = schoolHistoryMapper.selectAll();
        historyList.forEach(this::processHistoryImageUrls);
        return historyList;
    }

    public SchoolHistory getSchoolHistoryById(Long id) {
        SchoolHistory history = schoolHistoryMapper.selectById(id);
        if (history != null) {
            processHistoryImageUrls(history);
        }
        return history;
    }

    /**
     * 处理校史图片URL
     */
    private void processHistoryImageUrls(SchoolHistory history) {
        if (history.getImages() != null && !history.getImages().isEmpty()) {
            try {
                List<String> images = objectMapper.readValue(
                    history.getImages(), new TypeReference<List<String>>() {}
                );
                List<String> fullUrls = images.stream()
                    .map(this::convertToFullUrl)
                    .toList();
                history.setImages(objectMapper.writeValueAsString(fullUrls));
            } catch (Exception e) {
                log.warn("处理校史图片URL失败: {}", e.getMessage());
            }
        }
    }

    public List<CulturalFeature> getAllCulturalFeatures() {
        return culturalFeatureMapper.selectAll();
    }

    public CulturalFeature getCulturalFeatureById(Long id) {
        return culturalFeatureMapper.selectById(id);
    }
}

