// 认证工具类
const api = require('./api.js');

/**
 * 微信登录
 */
function wechatLogin(code, userInfo) {
  return api
    .post('/auth/wechat/login', {
      code: code,
      nickname: userInfo.nickName,
      avatarUrl: userInfo.avatarUrl,
    })
    .then(data => {
      // 保存token和用户信息
      wx.setStorageSync('token', data.token);
      wx.setStorageSync('userId', data.userId);
      wx.setStorageSync('userInfo', {
        userId: data.userId,
        nickname: data.nickname,
        nickName: data.nickname,
        avatarUrl: data.avatarUrl,
      });
      return data;
    });
}

/**
 * 检查登录状态
 */
function checkLogin() {
  const token = wx.getStorageSync('token');
  const userId = wx.getStorageSync('userId');
  return !!(token && userId);
}

/**
 * 获取用户ID
 */
function getUserId() {
  return wx.getStorageSync('userId');
}

/**
 * 获取用户信息
 */
function getUserInfo() {
  return wx.getStorageSync('userInfo');
}

/**
 * 退出登录
 */
function logout() {
  wx.removeStorageSync('token');
  wx.removeStorageSync('userId');
  wx.removeStorageSync('userInfo');
}

module.exports = {
  wechatLogin,
  checkLogin,
  getUserId,
  getUserInfo,
  logout,
};
