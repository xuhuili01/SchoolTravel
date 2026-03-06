// 文化内容API封装
const api = require('./api.js');

/**
 * 获取所有文化景点
 */
function getCultureSpots() {
  return api.get('/culture/spots');
}

/**
 * 获取文化景点详情
 */
function getCultureSpotDetail(id) {
  return api.get(`/culture/spot/${id}`);
}

/**
 * 获取所有校史
 */
function getSchoolHistory() {
  return api.get('/culture/history');
}

/**
 * 获取校史详情
 */
function getSchoolHistoryDetail(id) {
  return api.get(`/culture/history/${id}`);
}

/**
 * 获取所有文化特色
 */
function getCulturalFeatures() {
  return api.get('/culture/features');
}

/**
 * 获取文化特色详情
 */
function getCulturalFeatureDetail(id) {
  return api.get(`/culture/feature/${id}`);
}

module.exports = {
  getCultureSpots,
  getCultureSpotDetail,
  getSchoolHistory,
  getSchoolHistoryDetail,
  getCulturalFeatures,
  getCulturalFeatureDetail,
};
