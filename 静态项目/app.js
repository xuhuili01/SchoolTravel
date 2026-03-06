// app.js
const auth = require('./utils/auth.js');

App({
  /**
   * 全局的初始数据
   */
  globalData: {
    userInfo: null,
    isLoggedIn: false,
  },

  /**
   * 分享数据临时存储
   */
  globalShareData: null,

  /**
   * 应用启动时
   */
  onLaunch() {
    // 检查登录状态
    this.checkLoginStatus();

    // 记录首次使用时间
    const firstUseDate = wx.getStorageSync('firstUseDate');
    if (!firstUseDate) {
      wx.setStorageSync('firstUseDate', new Date().toISOString());
    }
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const isLoggedIn = auth.checkLogin();
    const userInfo = auth.getUserInfo();

    this.globalData.isLoggedIn = isLoggedIn;
    this.globalData.userInfo = userInfo;

    console.log('登录状态检查:', { isLoggedIn, userInfo });
  },

  /**
   * 更新登录状态
   */
  updateLoginStatus(isLoggedIn, userInfo) {
    this.globalData.isLoggedIn = isLoggedIn;
    this.globalData.userInfo = userInfo;
  },
});
