// pages/more/settings/settings.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    messageNotification: true,
    likeNotification: true,
    activityPush: false,
    cacheSize: '12.5',
    version: '2.1.0',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.loadSettings();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.calculateCacheSize();
  },

  /**
   * 加载设置
   */
  loadSettings() {
    const settings = wx.getStorageSync('userSettings') || {};
    this.setData({
      messageNotification: settings.messageNotification !== false,
      likeNotification: settings.likeNotification !== false,
      activityPush: settings.activityPush === true,
    });
  },

  /**
   * 保存设置
   */
  saveSettings() {
    const settings = {
      messageNotification: this.data.messageNotification,
      likeNotification: this.data.likeNotification,
      activityPush: this.data.activityPush,
    };
    wx.setStorageSync('userSettings', settings);
  },

  /**
   * 切换消息通知
   */
  toggleMessageNotification(e) {
    this.setData({ messageNotification: e.detail.value });
    this.saveSettings();
    wx.showToast({
      title: e.detail.value ? '已开启' : '已关闭',
      icon: 'none',
    });
  },

  /**
   * 切换点赞提醒
   */
  toggleLikeNotification(e) {
    this.setData({ likeNotification: e.detail.value });
    this.saveSettings();
    wx.showToast({
      title: e.detail.value ? '已开启' : '已关闭',
      icon: 'none',
    });
  },

  /**
   * 切换活动推送
   */
  toggleActivityPush(e) {
    this.setData({ activityPush: e.detail.value });
    this.saveSettings();
    wx.showToast({
      title: e.detail.value ? '已开启' : '已关闭',
      icon: 'none',
    });
  },

  /**
   * 计算缓存大小
   */
  calculateCacheSize() {
    try {
      const res = wx.getStorageInfoSync();
      const sizeInMB = (res.currentSize / 1024).toFixed(1);
      this.setData({ cacheSize: sizeInMB });
    } catch (e) {
      console.error('获取缓存信息失败:', e);
    }
  },

  /**
   * 清除缓存
   */
  clearCache() {
    wx.showModal({
      title: '清除缓存',
      content: '确定要清除所有缓存数据吗？此操作不可恢复。',
      confirmColor: '#EF4444',
      success: (res) => {
        if (res.confirm) {
          wx.clearStorage({
            success: () => {
              wx.showToast({
                title: '缓存已清除',
                icon: 'success',
              });
              this.setData({ cacheSize: '0.0' });
            },
            fail: () => {
              wx.showToast({
                title: '清除失败',
                icon: 'none',
              });
            },
          });
        }
      },
    });
  },

  /**
   * 检查更新
   */
  checkUpdate() {
    wx.showLoading({ title: '检查中...' });
    
    // 模拟检查更新
    setTimeout(() => {
      wx.hideLoading();
      wx.showModal({
        title: '检查完成',
        content: '当前已是最新版本',
        showCancel: false,
      });
    }, 1500);
  },

  /**
   * 查看隐私政策
   */
  viewPrivacyPolicy() {
    wx.navigateTo({
      url: '/package-more/pages/more/privacy/privacy',
    });
  },

  /**
   * 查看用户协议
   */
  viewUserAgreement() {
    wx.navigateTo({
      url: '/package-more/pages/more/agreement/agreement',
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '设置 - 校园智慧导览',
      path: '/package-more/pages/more/settings/settings',
    };
  },
});
