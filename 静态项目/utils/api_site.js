// 地点API封装
const api = require('./api.js');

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
  return api.get('/site/search', {
    keyword: keyword,
  });
}

/**
 * 获取地点详情
 */
function getSiteDetail(id) {
  return api.get(`/site/${id}`);
}

module.exports = {
  getSitesByCampus,
  getSitesByCategory,
  searchSites,
  getSiteDetail,
};
