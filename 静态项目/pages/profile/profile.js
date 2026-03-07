// pages/profile/profile.js
const app = getApp();
const auth = require('../../utils/auth.js');
const apiInteraction = require('../../utils/api_interaction.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    isLoggedIn: false,
    userInfo: null,
    userLevel: 1,
    userStatusLabel: '',
    stats: {
      likes: 0,
      shares: 0,
      days: 0,
    },
    myLikes: [],
    myBookmarks: [],
    myPosts: [],
    myInteractions: [],
    recentActivity: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.checkLoginStatus();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.checkLoginStatus();
    this.loadUserData();
    this.loadRecentActivity();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    // 清理定时器，防止内存泄漏
    if (this._loadTimer) {
      clearTimeout(this._loadTimer);
    }
    this._loading = false;
  },

  /**
   * 检查登录状态
   */
  checkLoginStatus() {
    const isLoggedIn = auth.checkLogin();
    const userInfo = auth.getUserInfo();

    this.setData({
      isLoggedIn,
      userInfo,
    });

    // 不再自动跳转到登录页面，让用户点击"立即登录"按钮后再跳转
  },

  /**
   * 加载用户数据
   */
  loadUserData() {
    // 从本地存储加载用户数据
    const myLikes = wx.getStorageSync('myLikes') || [];
    const myBookmarks = wx.getStorageSync('myBookmarks') || [];
    const myPosts = wx.getStorageSync('myPosts') || [];
    const myInteractions = wx.getStorageSync('myInteractions') || [];

    // 计算统计数据
    const stats = {
      likes: myLikes.length,
      shares: this.calculateShares(),
      days: this.calculateActiveDays(),
    };

    // 根据统计数据计算用户状态标签
    const userStatusLabel = this.calculateUserStatus(stats);

    // 动态计算用户等级
    const userLevel = this.calculateUserLevel({
      likes: myLikes.length,
      bookmarks: myBookmarks.length,
      posts: myPosts.length,
      interactions: myInteractions.length,
      shares: stats.shares,
      days: stats.days,
    });

    this.setData({
      myLikes,
      myBookmarks,
      myPosts,
      myInteractions,
      stats,
      userStatusLabel,
      userLevel,
    });
  },

  /**
   * 根据活跃度计算用户状态标签
   */
  calculateUserStatus(stats) {
    const { likes, shares, days } = stats || {};
    const interactions = (likes || 0) + (shares || 0);

    // 简单的规则示例：
    // - 天数 < 3 且互动较少：新同学
    // - 天数 >= 3 且 < 10，或互动中等：活跃用户
    // - 天数 >= 10 且互动较高：校园达人
    if (!days || days < 3) {
      return '新同学';
    }

    if (days >= 10 && interactions >= 20) {
      return '校园达人';
    }

    if (interactions >= 5) {
      return '活跃用户';
    }

    return '活跃用户';
  },

  /**
   * 根据用户行为动态计算用户等级（Lv）
   * 说明：
   * - 使用本地存储中的统计数据进行简单的计算
   * - 通过分数累加计算等级，分数阈值可根据需求调整
   * - 默认最低等级为 1
   */
  calculateUserLevel(payload) {
    const p = payload || {};

    const likes = Number(p.likes) || 0;
    const bookmarks = Number(p.bookmarks) || 0;
    const posts = Number(p.posts) || 0;
    const interactions = Number(p.interactions) || 0;
    const shares = Number(p.shares) || 0;
    const days = Number(p.days) || 0;

    // 简单的评分规则（可根据需求调整）
    // - 点赞：1 分
    // - 收藏：2 分
    // - 发布：5 分
    // - 分享：3 分
    // - 活跃天数：1 分
    // - 互动记录：1 分（参考性质）
    const score =
      likes * 1 +
      bookmarks * 2 +
      posts * 5 +
      shares * 3 +
      days * 1 +
      interactions * 1;

    // 等级线性增长：每 20 分升 1 级，最高 50 级
    const level = Math.min(50, Math.max(1, Math.floor(score / 20) + 1));
    return level;
  },

  /**
   * 加载最近活动 - 从后端获取真实时间线数据
   */
  async loadRecentActivity() {
    try {
      const timeline = await apiInteraction.getUserTimeline();

      // 取最近4条，转换格式
      const recentActivity = timeline.slice(0, 4).map(item => {
        const typeMap = {
          like: { icon: '❤️', title: '点赞了内容' },
          bookmark: { icon: '⭐', title: '收藏了内容' },
          comment: { icon: '💬', title: '评论了内容' },
          post: { icon: '📝', title: '发布了内容' },
        };
        const info = typeMap[item.type] || { icon: '�', title: '进行了互动' };

        return {
          id: item.id,
          icon: info.icon,
          title: info.title,
          time: this.formatTime(new Date(item.createTime)),
        };
      });

      this.setData({ recentActivity });
    } catch (error) {
      console.error('加载最近活动失败:', error);
      this.setData({ recentActivity: [] });
    }
  },

  /**
   * 计算分享次数
   */
  calculateShares() {
    // 从本地存储获取分享数据（真实数据）
    const myShares = wx.getStorageSync('myShares') || [];
    return myShares.length;
  },

  /**
   * 格式化时间显示
   */
  formatTime(date) {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) {
      return '刚刚';
    } else if (diffMins < 60) {
      return `${diffMins}分钟前`;
    } else if (diffHours < 24) {
      return `${diffHours}小时前`;
    } else if (diffDays === 1) {
      return '昨天';
    } else if (diffDays < 7) {
      return `${diffDays}天前`;
    } else {
      const month = date.getMonth() + 1;
      const day = date.getDate();
      return `${month}月${day}日`;
    }
  },

  /**
   * 计算活跃天数
   */
  calculateActiveDays() {
    const firstUseDate = wx.getStorageSync('firstUseDate');
    if (firstUseDate) {
      const firstDate = new Date(firstUseDate);
      const today = new Date();
      const diffTime = Math.abs(today - firstDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      return Math.min(diffDays, 365);
    }
    // 没有记录时返回0，而非随机数
    return 0;
  },

  /**
   * 跳转到登录页面
   */
  navigateToLogin() {
    wx.navigateTo({
      url: '/pages/login/login',
    });
  },

  /**
   * 退出登录
   */
  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: res => {
        if (res.confirm) {
          // 清除登录信息
          auth.logout();

          this.setData({
            isLoggedIn: false,
            userInfo: null,
          });

          wx.showToast({
            title: '已退出登录',
            icon: 'success',
          });

          // 跳转到登录页面
          setTimeout(() => {
            wx.navigateTo({
              url: '/pages/login/login',
            });
          }, 1500);
        }
      },
    });
  },

  /**
   * 跳转到我的点赞页面 - 简化版本
   */
  navigateToLikes() {
    console.log('开始跳转到我的点赞页面');

    // 防止重复点击
    if (this._navigating) {
      console.log('正在跳转中，防止重复点击');
      return;
    }

    this._navigating = true;

    // 简化导航逻辑，直接跳转
    wx.navigateTo({
      url: '/package-profile/pages/profile/likes/likes',
      success: () => {
        console.log('跳转到我的点赞页面成功');
        this._navigating = false;
      },
      fail: err => {
        console.error('跳转到我的点赞页面失败:', err);
        this._navigating = false;

        // 简化错误处理
        wx.showToast({
          title: '页面跳转失败，请重试',
          icon: 'none',
          duration: 2000,
        });
      },
    });
  },

  /**
   * 跳转到我的收藏页面 - 简化版本
   */
  navigateToBookmarks() {
    console.log('开始跳转到我的收藏页面');

    // 防止重复点击
    if (this._navigating) {
      console.log('正在跳转中，防止重复点击');
      return;
    }

    this._navigating = true;

    // 简化导航逻辑，直接跳转
    wx.navigateTo({
      url: '/package-profile/pages/profile/bookmarks/bookmarks',
      success: () => {
        console.log('跳转到我的收藏页面成功');
        this._navigating = false;
      },
      fail: err => {
        console.error('跳转到我的收藏页面失败:', err);
        this._navigating = false;

        // 简化错误处理
        wx.showToast({
          title: '页面跳转失败，请重试',
          icon: 'none',
          duration: 2000,
        });
      },
    });
  },

  /**
   * 跳转到我的发布页面
   */
  navigateToPosts() {
    console.log('开始跳转到我的发布页面');

    wx.navigateTo({
      url: '/package-profile/pages/profile/posts/posts',
    });
  },

  /**
   * 跳转到我的互动页面 - 简化版本
   */
  navigateToInteractions() {
    console.log('开始跳转到我的互动页面');

    // 防止重复点击
    if (this._navigating) {
      console.log('正在跳转中，防止重复点击');
      return;
    }

    this._navigating = true;

    // 简化导航逻辑，直接跳转
    wx.navigateTo({
      url: '/package-profile/pages/profile/interactions/interactions',
      success: () => {
        console.log('跳转到我的互动页面成功');
        this._navigating = false;
      },
      fail: err => {
        console.error('跳转到我的互动页面失败:', err);
        this._navigating = false;

        // 简化错误处理
        wx.showToast({
          title: '页面跳转失败，请重试',
          icon: 'none',
          duration: 2000,
        });
      },
    });
  },

  /**
   * 查看获赞详情
   */
  viewLikesDetail() {
    wx.showToast({
      title: `共获得 ${this.data.stats.likes} 个赞`,
      icon: 'none',
      duration: 2000,
    });
  },

  /**
   * 查看分享详情
   */
  viewSharesDetail() {
    wx.showToast({
      title: `共分享 ${this.data.stats.shares} 次`,
      icon: 'none',
      duration: 2000,
    });
  },

  /**
   * 查看天数详情
   */
  viewDaysDetail() {
    wx.showToast({
      title: `已活跃 ${this.data.stats.days} 天`,
      icon: 'none',
      duration: 2000,
    });
  },

  /**
   * 查看全部活动
   */
  viewAllActivity() {
    this.navigateToInteractions();
  },

  /**
   * 编辑资料
   */
  editProfile() {
    if (!this.data.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      return;
    }

    wx.navigateTo({
      url: '/package-profile/pages/profile/edit/edit',
    });
  },

  /**
   * 查看设置
   */
  viewSettings() {
    wx.navigateTo({
      url: '/package-more/pages/more/settings/settings',
      success: () => {
        console.log('跳转到设置页面');
      },
      fail: err => {
        console.log('跳转失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 查看关于我们
   */
  viewAbout() {
    wx.navigateTo({
      url: '/package-more/pages/more/about/about',
      success: () => {
        console.log('跳转到关于页面');
      },
      fail: err => {
        console.log('跳转失败:', err);
        wx.showToast({
          title: '页面跳转失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.checkLoginStatus();
    this.loadUserData();
    this.loadRecentActivity();

    wx.stopPullDownRefresh();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '我的个人中心 - 校园智慧导览',
      path: '/pages/profile/profile',
      imageUrl: '/images/zhixie_up.jpg',
    };
  },

  /**
   * 预加载页面数据 - 性能优化
   */
  preloadPageData(pageType) {
    try {
      console.log(`开始预加载${pageType}页面数据`);

      // 获取基础数据
      const myLikes = wx.getStorageSync('myLikes') || [];
      const myBookmarks = wx.getStorageSync('myBookmarks') || [];
      const myComments = wx.getStorageSync('myComments') || [];
      const myShares = wx.getStorageSync('myShares') || [];

      // 根据页面类型预加载相关数据
      let preloadData = {};

      switch (pageType) {
        case 'likes':
          preloadData = {
            likedIds: myLikes,
            preloadTime: Date.now(),
          };
          break;

        case 'bookmarks':
          preloadData = {
            bookmarkedIds: myBookmarks,
            preloadTime: Date.now(),
          };
          break;

        case 'interactions':
          preloadData = {
            likedIds: myLikes,
            bookmarkedIds: myBookmarks,
            commentedIds: myComments,
            sharedIds: myShares,
            preloadTime: Date.now(),
          };
          break;
      }

      // 存储到全局数据和本地存储
      const app = getApp();
      if (!app.globalData) app.globalData = {};
      app.globalData[`${pageType}PreloadData`] = preloadData;

      // 同时存储到本地存储，确保数据可用
      wx.setStorageSync(`${pageType}PreloadData`, preloadData);

      console.log(`${pageType}页面数据预加载完成`, preloadData);
    } catch (error) {
      console.error(`预加载${pageType}页面数据失败:`, error);
    }
  },
});
