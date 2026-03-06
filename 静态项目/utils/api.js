// API工具类
const apiConfig = require('./api_config.js');
const API_BASE_URL = apiConfig.API_BASE_URL;

/**
 * 封装微信小程序请求
 */
function request(options) {
  return new Promise((resolve, reject) => {
    // 获取token
    const token = wx.getStorageSync('token');
    const userId = wx.getStorageSync('userId');

    // 设置请求头
    const header = {
      'Content-Type': 'application/json',
      ...options.header,
    };

    // 如果有token，添加到请求头
    if (token) {
      header['Authorization'] = `Bearer ${token}`;
    }

    // 如果有userId，添加到请求头
    if (userId) {
      header['userId'] = userId;
    }

    wx.request({
      url: API_BASE_URL + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: header,
      success: res => {
        if (res.statusCode === 200) {
          if (res.data.code === 200) {
            resolve(res.data.data);
          } else {
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none',
            });
            reject(res.data);
          }
        } else {
          wx.showToast({
            title: '网络错误',
            icon: 'none',
          });
          reject(res);
        }
      },
      fail: err => {
        wx.showToast({
          title: '网络请求失败',
          icon: 'none',
        });
        reject(err);
      },
    });
  });
}

/**
 * GET请求
 */
function get(url, data) {
  return request({
    url: url,
    method: 'GET',
    data: data,
  });
}

/**
 * POST请求
 */
function post(url, data, params) {
  // 如果有params参数，拼接到URL
  let fullUrl = url;
  if (params) {
    const queryString = Object.keys(params)
      .map(key => `${key}=${encodeURIComponent(params[key])}`)
      .join('&');
    fullUrl += (url.indexOf('?') > -1 ? '&' : '?') + queryString;
  }

  return request({
    url: fullUrl,
    method: 'POST',
    data: data,
  });
}

/**
 * PUT请求
 */
function put(url, data) {
  return request({
    url: url,
    method: 'PUT',
    data: data,
  });
}

/**
 * DELETE请求
 */
function del(url, data) {
  return request({
    url: url,
    method: 'DELETE',
    data: data,
  });
}

/**
 * 文件上传
 */
function uploadFile(filePath, name = 'file') {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    const userId = wx.getStorageSync('userId');

    wx.uploadFile({
      url: API_BASE_URL + '/file/upload/image',
      filePath: filePath,
      name: name,
      header: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(userId ? { userId } : {}),
      },
      success: res => {
        try {
          const data = JSON.parse(res.data);
          if (data.code === 200) {
            resolve(data.data);
          } else {
            reject(data);
          }
        } catch (e) {
          reject(e);
        }
      },
      fail: reject,
    });
  });
}

/**
 * 视频上传
 */
function uploadVideo(filePath, name = 'file') {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token');
    const userId = wx.getStorageSync('userId');

    wx.showLoading({
      title: '视频上传中...',
      mask: true,
    });

    wx.uploadFile({
      url: API_BASE_URL + '/file/upload/video',
      filePath: filePath,
      name: name,
      header: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(userId ? { userId } : {}),
      },
      success: res => {
        wx.hideLoading();
        try {
          const data = JSON.parse(res.data);
          if (data.code === 200) {
            resolve(data.data);
          } else {
            wx.showToast({
              title: data.message || '视频上传失败',
              icon: 'none',
            });
            reject(data);
          }
        } catch (e) {
          wx.showToast({
            title: '视频上传失败',
            icon: 'none',
          });
          reject(e);
        }
      },
      fail: err => {
        wx.hideLoading();
        wx.showToast({
          title: '网络错误，上传失败',
          icon: 'none',
        });
        reject(err);
      },
    });
  });
}

module.exports = {
  request,
  get,
  post,
  put,
  del,
  uploadFile,
  uploadVideo,
  API_BASE_URL,
};
