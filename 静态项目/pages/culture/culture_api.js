// 文化内容页面API调用封装
const apiCulture = require('../../utils/api_culture.js');

/**
 * 获取生态文化园景点列表
 */
function getEcologicalGarden() {
  return apiCulture.getCultureSpots();
}

/**
 * 获取校史知识库
 */
function getSchoolHistory() {
  return apiCulture.getSchoolHistory();
}

/**
 * 获取文化景点详情
 */
function getCultureSpotDetail(id) {
  return apiCulture.getCultureSpotDetail(id);
}

/**
 * 获取校史详情
 */
function getSchoolHistoryDetail(id) {
  return apiCulture.getSchoolHistoryDetail(id);
}

/**
 * 获取文化特色列表
 */
function getCulturalFeatures() {
  return apiCulture.getCulturalFeatures();
}

/**
 * 获取文化特色详情
 */
function getCulturalFeatureDetail(id) {
  return apiCulture.getCulturalFeatureDetail(id);
}

module.exports = {
  getEcologicalGarden,
  getSchoolHistory,
  getCultureSpotDetail,
  getSchoolHistoryDetail,
  getCulturalFeatures,
  getCulturalFeatureDetail,
};
