// 失物招领页面API调用封装
const api = require('../../../../utils/api.js');

/**
 * 发布失物/招领信息
 */
function createLostFound(data) {
  return api.post('/lost-found/create', data);
}

/**
 * 获取失物招领列表
 */
function getLostFoundList(type, status, keyword) {
  const params = {};
  if (type) params.type = type;
  if (status) params.status = status;
  if (keyword) params.keyword = keyword;

  let url = '/lost-found/list';
  if (Object.keys(params).length > 0) {
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    url += '?' + queryString;
  }
  return api.get(url);
}

/**
 * 获取我的失物招领列表
 */
function getMyLostFoundList() {
  return api.get('/lost-found/my');
}

/**
 * 获取失物招领详情
 */
function getLostFoundDetail(id) {
  return api.get(`/lost-found/${id}`);
}

/**
 * 更新失物招领信息
 */
function updateLostFound(id, data) {
  return api.put(`/lost-found/${id}`, data);
}

/**
 * 删除失物招领信息
 */
function deleteLostFound(id) {
  return api.del(`/lost-found/${id}`);
}

module.exports = {
  createLostFound,
  getLostFoundList,
  getMyLostFoundList,
  getLostFoundDetail,
  updateLostFound,
  deleteLostFound,
};
