// pages/more/about/about.js
Page({
  /**
   * 页面的初始数据
   */
  data: {
    version: '2.1.0',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取小程序版本信息
    const accountInfo = wx.getAccountInfoSync();
    if (accountInfo && accountInfo.miniProgram) {
      this.setData({
        version: accountInfo.miniProgram.version || '2.1.0',
      });
    }
  },

  /**
   * 复制邮箱
   */
  copyEmail() {
    wx.setClipboardData({
      data: 'campus@example.edu.cn',
      success: () => {
        wx.showToast({
          title: '邮箱已复制',
          icon: 'success',
        });
      },
    });
  },

  /**
   * 预览 Logo
   */
  previewLogo() {
    wx.previewImage({
      urls: ['/images/tabbar/icon_home_HL.png'],
      current: '/images/tabbar/icon_home_HL.png',
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '关于 - 校园智慧导览',
      path: '/package-more/pages/more/about/about',
      imageUrl: '/images/zhixie_up.jpg',
    };
  },

  /**
   * 分享到朋友圈
   */
  onShareTimeline() {
    return {
      title: '校园智慧导览 - 探索校园，发现精彩',
      query: '',
      imageUrl: '/images/zhixie_up.jpg',
    };
  },
});
