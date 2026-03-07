// 地点页面API调用封装
const api = require('../../../utils/api.js');

/**
 * 获取所有校区完整数据（包含分类和点位）
 */
function getAllCampusData() {
  return api.get('/campus/all');
}

/**
 * 根据校区获取地点列表
 */
function getSitesByCampus(campusId) {
  return api.get(`/site/campus/${campusId}`);
}

/**
 * 根据分类获取地点列表
 */
function getSitesByCategory(categoryId) {
  return api.get(`/site/category/${categoryId}`);
}

/**
 * 搜索地点
 */
function searchSites(keyword) {
  return api.get('/site/search', { keyword });
}

/**
 * 获取地点详情
 */
function getSiteDetail(id) {
  return api.get(`/site/${id}`);
}

module.exports = {
  getAllCampusData,
  getSitesByCampus,
  getSitesByCategory,
  searchSites,
  getSiteDetail,
};
