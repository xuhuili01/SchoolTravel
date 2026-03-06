// 互动内容API封装
const api = require('./api.js');

/**
 * 发布帖子
 */
function createPost(postData) {
  return api.post('/interaction/post/create', postData);
}

/**
 * 获取帖子列表
 * @param {string} type - 帖子类型
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 * @param {number} userId - 用户ID
 */
function getPostList(type, page, pageSize, userId) {
  const params = {};
  if (type) params.type = type;
  if (page) params.page = page;
  if (pageSize) params.pageSize = pageSize;
  if (userId) params.userId = userId;

  let url = '/interaction/post/list';
  if (Object.keys(params).length > 0) {
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    url += '?' + queryString;
  }
  return api.get(url);
}

/**
 * 获取帖子详情
 */
function getPostDetail(id) {
  return api.get(`/interaction/post/${id}`);
}

/**
 * 创建评论
 */
function createComment(commentData) {
  return api.post('/interaction/comment/create', commentData);
}

/**
 * 获取评论列表
 * @param {number} postId - 帖子ID
 * @param {number} page - 页码
 * @param {number} pageSize - 每页数量
 */
function getCommentList(postId, page, pageSize) {
  const params = {};
  if (page) params.page = page;
  if (pageSize) params.pageSize = pageSize;

  let url = `/interaction/comment/list/${postId}`;
  if (Object.keys(params).length > 0) {
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    url += '?' + queryString;
  }
  return api.get(url);
}

/**
 * 点赞/取消点赞
 */
function toggleLike(targetType, targetId) {
  return api.post('/interaction/like', null, {
    targetType: targetType,
    targetId: targetId,
  });
}

/**
 * 收藏/取消收藏
 */
function toggleBookmark(postId) {
  return api.post('/interaction/bookmark', null, {
    postId: postId,
  });
}

/**
 * 获取点赞状态
 */
function getLikeStatus(targetType, targetId) {
  return api.get('/interaction/like/status', {
    targetType: targetType,
    targetId: targetId,
  });
}

/**
 * 获取收藏状态
 */
function getBookmarkStatus(postId) {
  return api.get('/interaction/bookmark/status', {
    postId: postId,
  });
}

/**
 * 获取用户点赞列表
 */
function getUserLikes() {
  return api.get('/interaction/user/likes');
}

/**
 * 获取用户收藏列表
 */
function getUserBookmarks() {
  return api.get('/interaction/user/bookmarks');
}

/**
 * 获取用户发布的帖子
 */
function getUserPosts() {
  return api.get('/interaction/user/posts');
}

/**
 * 删除帖子
 */
function deletePost(id) {
  return api.del(`/interaction/post/${id}`);
}

/**
 * 更新帖子
 */
function updatePost(id, postData) {
  return api.put(`/interaction/post/${id}`, postData);
}

/**
 * 获取帖子详情（包含点赞收藏状态）
 */
function getPostDetailWithStatus(id) {
  return api.get(`/interaction/post/detail/${id}`);
}

/**
 * 获取用户互动时间线
 */
function getUserTimeline() {
  return api.get('/interaction/user/timeline');
}

module.exports = {
  createPost,
  getPostList,
  getPostDetail,
  createComment,
  getCommentList,
  toggleLike,
  toggleBookmark,
  getLikeStatus,
  getBookmarkStatus,
  getUserLikes,
  getUserBookmarks,
  getUserPosts,
  deletePost,
  updatePost,
  getPostDetailWithStatus,
  getUserTimeline,
};
