// pages/interaction/interaction.js
const api = require('../../utils/api.js');
const apiInteraction = require('../../utils/api_interaction.js');
const auth = require('../../utils/auth.js');
const wsCounts = require('../../utils/ws_counts.js');

function isDevtoolsTmpUrl(path) {
  if (typeof path !== 'string') return false;
  return /^https?:\/\/(127\.0\.0\.1|localhost):\d+\/__tmp__\//.test(path);
}

Page({
  /**
   * 页面的初始数据
   */
  data: {
    currentTab: 0, // 当前选中的标签
    contentList: [], // 内容列表
    hasMore: true, // 是否有更多内容
    page: 1, // 当前页码
    pageSize: 999, // 每页数量（设置为999以一次性加载所有帖子）
    commentInputs: {}, // 评论输入内容
    likedPosts: {}, // 已点赞的帖子记录
    bookmarkedPosts: {}, // 已收藏的帖子记录
    currentShareData: null, // 当前分享数据
    loading: false, // 加载状态
    loadingMore: false, // 加载更多状态
    scrollTop: 0, // 滚动位置
  },

  onCountsMessage(msg) {
    if (!msg || msg.type !== 'postCounts') return;
    const postId = msg.postId;
    if (postId === undefined || postId === null) return;

    const currentItem = (this.data.contentList || []).find(item => String(item.id) === String(postId));
    if (!currentItem) return;

    const currentLikes = Number(currentItem.likes || 0);
    const currentBookmarks = Number(currentItem.bookmarkCount || 0);

    let abnormal = false;

    // 检测点赞数异常
    if (msg.likeCount !== undefined) {
      const incomingLikes = Number(msg.likeCount);
      if (Number.isFinite(incomingLikes) && incomingLikes >= 0) {
        const allowDrop = currentLikes <= 1 ? 1 : 2;
        if (incomingLikes < currentLikes - allowDrop) {
          abnormal = true;
        }
      }
    }

    // 检测收藏数异常
    if (msg.bookmarkCount !== undefined) {
      const incomingBookmarks = Number(msg.bookmarkCount);
      if (Number.isFinite(incomingBookmarks) && incomingBookmarks >= 0) {
        const allowDrop = currentBookmarks <= 1 ? 1 : 2;
        if (incomingBookmarks < currentBookmarks - allowDrop) {
          abnormal = true;
        }
      }
    }

    // 正常更新
    const contentList = (this.data.contentList || []).map(item => {
      if (String(item.id) !== String(postId)) return item;
      return {
        ...item,
        likes: msg.likeCount !== undefined ? msg.likeCount : item.likes,
        bookmarkCount: msg.bookmarkCount !== undefined ? msg.bookmarkCount : item.bookmarkCount,
      };
    });
    this.setData({ contentList });

    // 检测到异常，重新拉取该帖子详情校准（防抖：3秒内同一帖子只拉一次）
    if (abnormal) {
      this._recalibrateMap = this._recalibrateMap || {};
      const now = Date.now();
      const lastTime = this._recalibrateMap[postId] || 0;
      if (now - lastTime > 3000) {
        this._recalibrateMap[postId] = now;
        setTimeout(() => this.refreshSinglePost(postId), 100);
      }
    }
  },

  toDetail(e) {
    const id = e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({
      url: `/package-home/pages/interaction/detail/detail?id=${id}`,
      success: res => {
        const eventChannel = res && res.eventChannel;
        if (!eventChannel || !eventChannel.on) return;

        eventChannel.on('postStatusChanged', payload => {
          if (!payload || String(payload.postId) !== String(id)) return;

          const contentList = (this.data.contentList || []).map(item => {
            if (String(item.id) !== String(id)) return item;
            return {
              ...item,
              likes: payload.likes !== undefined ? payload.likes : item.likes,
              isLiked: payload.isLiked !== undefined ? payload.isLiked : item.isLiked,
              isBookmarked:
                payload.isBookmarked !== undefined ? payload.isBookmarked : item.isBookmarked,
            };
          });

          this.setData({ contentList });
        });
      },
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 清除旧的模拟评论数据（避免显示假数据）
    this.clearOldMockComments();
    
    // 检查登录状态
    if (!auth.checkLogin()) {
      this.wechatLogin();
    }

    // 先加载内容列表，再加载点赞和收藏状态
    this.loadContentList();

    wsCounts.ensureConnected();
    this._wsUnsub = wsCounts.addListener(this.onCountsMessage.bind(this));
  },

  onUnload() {
    if (this._wsUnsub) {
      try {
        this._wsUnsub();
      } catch (e) {
        // ignore
      }
      this._wsUnsub = null;
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 页面显示时刷新数据
    this.setData({ page: 1 });
    this.loadContentList(true);
    // loadContentList 内部会调用 loadLikeAndBookmarkStatus
  },

  /**
   * 切换标签
   */
  async switchTab(e) {
    const index = e.currentTarget.dataset.index;
    this.setData({
      currentTab: index,
      page: 1,
    });
    await this.loadContentList(true);
  },

  /**
   * 微信登录
   */
  wechatLogin() {
    wx.login({
      success: res => {
        if (res.code) {
          wx.getUserProfile({
            desc: '用于完善用户资料',
            success: userRes => {
              auth
                .wechatLogin(res.code, userRes.userInfo)
                .then(() => {
                  this.loadContentList();
                })
                .catch(err => {
                  console.error('登录失败:', err);
                });
            },
          });
        }
      },
    });
  },

  /**
   * 加载点赞和收藏状态
   * @param {boolean} isRefresh - 是否是刷新模式（刷新模式会重置状态，追加模式会合并状态）
   */
  async loadLikeAndBookmarkStatus(isRefresh = true) {
    if (!auth.checkLogin()) return;

    const userId = auth.getUserId();
    let likedPosts = isRefresh ? {} : { ...this.data.likedPosts };
    let bookmarkedPosts = isRefresh ? {} : { ...this.data.bookmarkedPosts };

    // 先从本地存储加载状态，确保一致性
    if (isRefresh) {
      try {
        const localLikes = wx.getStorageSync('myLikes') || [];
        localLikes.forEach(likeItem => {
          const contentId = typeof likeItem === 'object' ? likeItem.contentId : likeItem;
          if (contentId) likedPosts[contentId] = true;
        });

        const localBookmarks = wx.getStorageSync('myBookmarks') || [];
        localBookmarks.forEach(bookmarkItem => {
          const contentId =
            typeof bookmarkItem === 'object' ? bookmarkItem.contentId : bookmarkItem;
          if (contentId) bookmarkedPosts[contentId] = true;
        });
      } catch (e) {
        console.error('读取本地存储失败:', e);
      }
    }

    // 再从API获取最新状态（如果有网络问题则保留本地状态）
    try {
      for (const item of this.data.contentList) {
        // 追加模式下只查询新加载的item
        if (!isRefresh && this.data.likedPosts.hasOwnProperty(item.id)) {
          continue;
        }

        try {
          const likeStatus = await api.get('/interaction/like/status', {
            targetType: 'post',
            targetId: item.id,
          });
          if (likeStatus.isLiked) {
            likedPosts[item.id] = true;
          } else {
            delete likedPosts[item.id];
          }

          const bookmarkStatus = await api.get('/interaction/bookmark/status', {
            postId: item.id,
          });
          if (bookmarkStatus.isBookmarked) {
            bookmarkedPosts[item.id] = true;
          } else {
            delete bookmarkedPosts[item.id];
          }
        } catch (e) {
          console.error('获取状态失败:', e);
        }
      }
    } catch (e) {
      console.error('批量获取状态失败，保留本地存储状态:', e);
    }

    // 更新 likedPosts 和 bookmarkedPosts 的同时，也更新 contentList 中的状态
    const contentList = this.data.contentList.map(item => ({
      ...item,
      isLiked: likedPosts[item.id] || false,
      isBookmarked: bookmarkedPosts[item.id] || false,
    }));

    this.setData({ likedPosts, bookmarkedPosts, contentList });
  },

  /**
   * 加载内容列表
   */
  async loadContentList(refresh = false) {
    if (this.data.loading) return;
    this.setData({ loading: true });

    let didShowLoading = false;
    try {
      wx.showLoading({ title: '加载中...' });
      didShowLoading = true;

      const { page, pageSize, currentTab } = this.data;

      // 根据当前标签添加类型过滤
      let type = null;
      if (currentTab > 0) {
        const tabTypes = ['', 'text', 'video', 'question'];
        type = tabTypes[currentTab];
      }

      // 调用API获取帖子列表（传递分页参数）
      const result = await apiInteraction.getPostList(type, page, pageSize);

      // 检查返回数据是否有效
      if (!result || !Array.isArray(result)) {
        console.warn('API返回数据格式异常:', result);
        this.setData({
          contentList: [],
          hasMore: false,
        });
        return;
      }

      // 转换数据格式
      const safeParseJsonArray = value => {
        if (!value) return [];
        if (Array.isArray(value)) return value;
        if (typeof value !== 'string') return [];
        try {
          const parsed = JSON.parse(value);
          return Array.isArray(parsed) ? parsed : [];
        } catch (e) {
          return [];
        }
      };

      const sanitizeImages = arr => {
        if (!Array.isArray(arr)) return [];
        return arr.filter(url => typeof url === 'string' && url && !isDevtoolsTmpUrl(url));
      };

      const currentUserId = wx.getStorageSync('userId');
      const localUserInfoRaw = wx.getStorageSync('userInfo') || {};
      const localUserInfo = {
        ...localUserInfoRaw,
        nickName: localUserInfoRaw.nickName || localUserInfoRaw.nickname,
        nickname: localUserInfoRaw.nickname || localUserInfoRaw.nickName,
      };

      const contentList = result.map(item => ({
        id: item.id,
        username:
          item.nickname
            ? item.nickname
            : currentUserId && String(item.userId) === String(currentUserId)
              ? localUserInfo.nickname || localUserInfo.nickName || '校园用户'
              : '用户' + item.userId,
        avatar:
          item.avatarUrl
            ? item.avatarUrl
            : currentUserId && String(item.userId) === String(currentUserId)
              ? localUserInfo.avatarUrl || '/images/hat.png'
              : '/images/hat.png',
        time: this.formatTime(new Date(item.createTime)),
        content: item.content,
        title: item.title,
        likes: item.likeCount || 0,
        bookmarkCount: item.bookmarkCount || 0,
        comments: item.commentCount || 0,
        views: item.viewCount || 0,
        isLiked: this.data.likedPosts[item.id] || false,
        isBookmarked: this.data.bookmarkedPosts[item.id] || false,
        showComments: false,
        commentList: [],
        images: sanitizeImages(safeParseJsonArray(item.images)),
        videos: safeParseJsonArray(item.videos),
        type: item.type,
      }));

      this.setData({
        contentList: refresh ? contentList : [...this.data.contentList, ...contentList],
        hasMore: contentList.length >= pageSize,
        page: refresh ? 1 : page + 1,
      });
    } catch (error) {
      console.error('加载内容列表失败:', error);
      wx.showToast({
        title: (error && error.message) || '加载失败',
        icon: 'none',
        duration: 2000,
      });
      this.setData({
        contentList: [],
        hasMore: false,
      });
    } finally {
      this.setData({ loading: false });
      if (didShowLoading) wx.hideLoading();
      if (refresh) {
        wx.stopPullDownRefresh();
      }
    }

    // 加载点赞和收藏状态（必须在setData之后执行）
    await this.loadLikeAndBookmarkStatus(refresh);
    
    // 追加模式下恢复滚动位置
    if (!refresh && this.savedScrollTop > 0) {
      this.setData({ scrollTop: this.savedScrollTop });
      this.savedScrollTop = 0;
    }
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
      const hour = date.getHours();
      const minute = date.getMinutes().toString().padStart(2, '0');
      return `${month}月${day}日 ${hour}:${minute}`;
    }
  },

  /**
   * 点赞/取消点赞内容
   */
  async likeContent(e) {
    if (!auth.checkLogin()) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      return;
    }

    const id = e.currentTarget.dataset.id;
    // 固定使用 'post' 作为 targetType，不从 dataset 获取
    const targetType = 'post';

    try {
      // 调用API切换点赞状态
      await api.post('/interaction/like', null, {
        targetType: targetType,
        targetId: id,
      });

      // 更新本地状态
      const likedPosts = { ...this.data.likedPosts };
      const currentItem = this.data.contentList.find(item => item.id === id);

      let isLiked = false;
      let likesDelta = 0;
      let message = '';

      if (likedPosts[id]) {
        // 取消点赞
        delete likedPosts[id];
        isLiked = false;
        likesDelta = -1;
        message = '💔 已取消点赞';
      } else {
        // 点赞
        likedPosts[id] = true;
        isLiked = true;
        likesDelta = 1;
        message = '❤️ 点赞成功';
      }

      const contentList = this.data.contentList.map(item => {
        if (item.id === id) {
          return {
            ...item,
            likes: Math.max(0, (item.likes || 0) + likesDelta),
            isLiked: isLiked,
          };
        }
        return item;
      });

      this.setData({
        contentList,
        likedPosts,
      });

      // 同步更新本地存储的点赞列表
      this.syncLikeStorage(id, isLiked);

      wx.showToast({
        title: message,
        icon: 'none',
        duration: 1000,
      });
    } catch (error) {
      console.error('点赞操作失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none',
      });
    }
  },

  /**
   * 同步点赞状态到本地存储
   */
  syncLikeStorage(contentId, isLiked) {
    let myLikes = wx.getStorageSync('myLikes') || [];

    if (isLiked) {
      // 添加点赞记录（存储为对象格式，包含时间信息）
      if (!myLikes.includes(contentId) && !myLikes.find(item => item.contentId === contentId)) {
        myLikes.push({
          contentId: contentId,
          time: new Date().toISOString(),
        });
      }
    } else {
      // 移除点赞记录
      myLikes = myLikes.filter(item => {
        if (typeof item === 'object' && item.contentId) {
          return item.contentId !== contentId;
        }
        return item !== contentId;
      });
    }

    wx.setStorageSync('myLikes', myLikes);
  },

  /**
   * 收藏/取消收藏内容
   */
  async bookmarkContent(e) {
    if (!auth.checkLogin()) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      return;
    }

    const id = e.currentTarget.dataset.id;

    this._bookmarkingMap = this._bookmarkingMap || {};
    const guardKey = String(id);
    if (this._bookmarkingMap[guardKey]) return;
    this._bookmarkingMap[guardKey] = true;

    // 记录点击瞬间的计数快照，避免 await 期间 websocket 推送更新导致“本地+1”叠加成 +2
    const prevItem = (this.data.contentList || []).find(item => String(item.id) === String(id));
    const prevCount = prevItem ? Number(prevItem.bookmarkCount || 0) : 0;

    try {
      // 调用API切换收藏状态
      await api.post('/interaction/bookmark', null, {
        postId: id,
      });

      // 更新本地状态
      const bookmarkedPosts = { ...this.data.bookmarkedPosts };
      let isBookmarked = false;
      let message = '';

      if (bookmarkedPosts[id]) {
        delete bookmarkedPosts[id];
        isBookmarked = false;
        message = '🗑️ 已取消收藏';
      } else {
        bookmarkedPosts[id] = true;
        isBookmarked = true;
        message = '⭐ 收藏成功';
      }

      const contentList = this.data.contentList.map(item => {
        if (String(item.id) === String(id)) {
          return {
            ...item,
            isBookmarked: isBookmarked,
            showBookmarkAnimation: isBookmarked,
            bookmarkCount: Math.max(0, prevCount + (isBookmarked ? 1 : -1)),
          };
        }
        return item;
      });

      this.setData({
        contentList,
        bookmarkedPosts,
      });

      // 同步更新本地存储的收藏列表
      this.syncBookmarkStorage(id, isBookmarked);

      wx.showToast({
        title: message,
        icon: 'none',
        duration: 1000,
      });

      // 移除动画标记
      if (isBookmarked) {
        setTimeout(() => {
          const updatedList = this.data.contentList.map(item => {
            if (item.id === id) {
              return { ...item, showBookmarkAnimation: false };
            }
            return item;
          });
          this.setData({ contentList: updatedList });
        }, 300);
      }
    } catch (error) {
      console.error('收藏操作失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none',
      });
    } finally {
      this._bookmarkingMap[guardKey] = false;
    }
  },

  /**
   * 同步收藏状态到本地存储
   */
  syncBookmarkStorage(contentId, isBookmarked) {
    const normalizedId = Number(contentId);
    let myBookmarks = wx.getStorageSync('myBookmarks') || [];

    const hasBookmark = myBookmarks.some(item => {
      if (typeof item === 'object' && item && item.contentId != null) {
        return Number(item.contentId) === normalizedId;
      }
      return Number(item) === normalizedId;
    });

    if (isBookmarked) {
      // 添加收藏记录（存储为对象格式，包含时间信息）
      if (!hasBookmark) {
        myBookmarks.push({
          contentId: normalizedId,
          time: new Date().toISOString(),
        });
      }
    } else {
      // 移除收藏记录
      myBookmarks = myBookmarks.filter(item => {
        if (typeof item === 'object' && item && item.contentId != null) {
          return Number(item.contentId) !== normalizedId;
        }
        return Number(item) !== normalizedId;
      });
    }

    // 去重：避免数字/字符串/对象重复或空白记录造成的重复存储
    const uniqMap = {};
    myBookmarks.forEach(item => {
      const id = typeof item === 'object' && item && item.contentId != null ? Number(item.contentId) : Number(item);
      if (!Number.isFinite(id)) return;
      if (!uniqMap[id]) {
        uniqMap[id] = typeof item === 'object' && item && item.contentId != null
          ? { ...item, contentId: id }
          : { contentId: id, time: new Date().toISOString() };
      }
    });
    myBookmarks = Object.values(uniqMap);

    wx.setStorageSync('myBookmarks', myBookmarks);
  },

  /**
   * 重新拉取单条帖子详情，用于 websocket 异常时校准
   */
  async refreshSinglePost(postId) {
    try {
      const result = await apiInteraction.getPostDetailWithStatus(postId);
      if (!result || !result.post) return;

      const postData = result.post;
      const updatedContentList = this.data.contentList.map(item => {
        if (String(item.id) !== String(postId)) return item;
        return {
          ...item,
          likes: postData.likeCount || 0,
          bookmarkCount: result.bookmarkCount || 0,
          comments: postData.commentCount || 0,
          views: postData.viewCount || 0,
          isLiked: result.isLiked || false,
          isBookmarked: result.isBookmarked || false,
        };
      });
      this.setData({ contentList: updatedContentList });
    } catch (error) {
      console.error('刷新单条帖子详情失败:', error);
    }
  },

  /**
   * 分享内容
   */
  shareContent(e) {
    const id = e.currentTarget.dataset.id;
    const type = e.currentTarget.dataset.type;

    if (!id) {
      wx.showToast({
        title: '分享失败，请重试',
        icon: 'none',
        duration: 1500,
      });
      return;
    }

    const currentItem = this.data.contentList.find(item => item.id === id);

    if (!currentItem) {
      wx.showToast({
        title: '分享失败，内容不存在',
        icon: 'none',
        duration: 1500,
      });
      return;
    }

    // 构建分享数据
    const shareData = {
      title: `${currentItem.username}的校园分享`,
      content:
        currentItem.content.substring(0, 50) + (currentItem.content.length > 50 ? '...' : ''),
      path: `/pages/interaction/interaction?shareId=${id}`,
      imageUrl:
        currentItem.images && currentItem.images.length > 0
          ? currentItem.images[0]
          : '/images/zhixie_kaifazhe.jpg',
    };

    // 记录分享互动历史
    this.recordInteraction('share', id, currentItem.content.substring(0, 30));

    // 保存分享记录到myShares（包含时间信息）
    let myShares = wx.getStorageSync('myShares') || [];
    const shareTime = new Date().toISOString();
    const shareItem = {
      contentId: id,
      time: shareTime,
      displayTime: this.formatTime(new Date(shareTime)),
    };

    // 检查是否已存在，避免重复
    const existingIndex = myShares.findIndex(item => {
      if (typeof item === 'object' && item.contentId) {
        return item.contentId === id;
      }
      return item === id;
    });

    if (existingIndex === -1) {
      myShares.push(shareItem);
    } else {
      // 更新时间
      myShares[existingIndex] = shareItem;
    }

    // 保存到本地存储
    wx.setStorageSync('myShares', myShares);

    // 使用全局数据传递，避免URL参数过长
    getApp().globalShareData = shareData;

    // 跳转到分享页面
    wx.navigateTo({
      url: '/package-home/pages/interaction/share/share',
      fail: err => {
        wx.showToast({
          title: '跳转失败，请重试',
          icon: 'none',
          duration: 1500,
        });
      },
    });
  },

  /**
   * 点赞后更新积分
   */
  updatePointsForLike(isLiked) {
    // 根据积分规则，点赞内容获得2积分
    const likePoints = 2;

    // 获取当前积分
    let currentPoints = wx.getStorageSync('userPoints') || 0;

    if (isLiked) {
      // 点赞，增加积分
      currentPoints += likePoints;

      // 显示积分增加提示
      wx.showToast({
        title: `获得${likePoints}积分！`,
        icon: 'success',
        duration: 1000,
      });
    }

    // 更新积分到本地存储
    wx.setStorageSync('userPoints', currentPoints);

    // 尝试发送全局事件通知其他页面更新积分显示（如果存在eventChannel）
    try {
      const eventChannel = this.getOpenerEventChannel();
      if (eventChannel && eventChannel.emit) {
        eventChannel.emit('pointsUpdate', { points: currentPoints });
      }
    } catch (error) {
      // 忽略事件发送错误，不影响主要功能
    }
  },

  /**
   * 记录互动历史
   */
  recordInteraction(type, contentId, contentTitle) {
    // 获取现有的互动历史
    let myInteractions = wx.getStorageSync('myInteractions') || [];

    // 记录互动历史
    const interaction = {
      type: type, // 'like', 'bookmark', 'share'
      contentId: contentId,
      contentTitle: contentTitle || '校园分享内容',
      timestamp: new Date().toISOString(),
    };

    // 添加到数组开头（最新的在前面）
    myInteractions.unshift(interaction);

    // 限制历史记录数量，最多保留100条
    if (myInteractions.length > 100) {
      myInteractions = myInteractions.slice(0, 100);
    }

    // 保存到本地存储
    wx.setStorageSync('myInteractions', myInteractions);
  },

  /**
   * 更新点赞状态（供其他页面调用）
   */
  updateLikeStatus(contentId, isLiked) {
    const likedPosts = { ...this.data.likedPosts };
    const contentList = this.data.contentList.map(item => {
      if (item.id === contentId) {
        return {
          ...item,
          likes: Math.max(0, (item.likes || 0) + (isLiked ? 1 : -1)),
          isLiked: isLiked,
        };
      }
      return item;
    });

    if (isLiked) {
      likedPosts[contentId] = true;
    } else {
      delete likedPosts[contentId];
    }

    this.setData({ likedPosts, contentList });
  },

  /**
   * 更新收藏状态（供其他页面调用）
   */
  updateBookmarkStatus(contentId, isBookmarked) {
    const bookmarkedPosts = { ...this.data.bookmarkedPosts };
    const contentList = this.data.contentList.map(item => {
      if (item.id === contentId) {
        return {
          ...item,
          isBookmarked: isBookmarked,
        };
      }
      return item;
    });

    if (isBookmarked) {
      bookmarkedPosts[contentId] = true;
    } else {
      delete bookmarkedPosts[contentId];
    }

    this.setData({ bookmarkedPosts, contentList });
  },

  /**
   * 预览图片
   */
  previewImage(e) {
    const index = e.currentTarget.dataset.index;
    const urls = e.currentTarget.dataset.urls;

    if (!urls || !Array.isArray(urls) || urls.length === 0) {
      wx.showToast({
        title: '图片不存在',
        icon: 'none',
      });
      return;
    }

    wx.previewImage({
      current: urls[index] || urls[0],
      urls,
    });
  },

  /**
   * 格式化评论时间
   */
  formatCommentTime(time) {
    const now = new Date();
    const diff = now - time;

    // 小于1分钟
    if (diff < 60000) {
      return '刚刚';
    }

    // 小于1小时
    if (diff < 3600000) {
      return Math.floor(diff / 60000) + '分钟前';
    }

    // 小于1天
    if (diff < 86400000) {
      return Math.floor(diff / 3600000) + '小时前';
    }

    // 小于7天
    if (diff < 604800000) {
      return Math.floor(diff / 86400000) + '天前';
    }

    // 超过7天，显示具体日期
    const date = new Date(time);
    return date.getMonth() + 1 + '月' + date.getDate() + '日';
  },

  /**
   * 查看评论
   */
  async viewComments(e) {
    const id = e.currentTarget.dataset.id;

    // 找到当前帖子
    const currentItem = this.data.contentList.find(item => item.id === id);
    if (!currentItem) return;

    // 如果当前是展开状态，则关闭评论区域，不重新加载
    if (currentItem.showComments) {
      const contentList = this.data.contentList.map(item => {
        if (item.id === id) {
          return { ...item, showComments: false };
        }
        return item;
      });
      this.setData({ contentList });
      return;
    }

    // 初始化评论分页状态
    this.loadCommentsForPost(id, 1, true);
  },

  /**
   * 加载评论（带分页）
   */
  async loadCommentsForPost(postId, page = 1, reset = false) {
    const currentItem = this.data.contentList.find(item => item.id === postId);
    if (!currentItem) return;

    // 设置加载状态
    const contentList = this.data.contentList.map(item => {
      if (item.id === postId) {
        return {
          ...item,
          isLoadingComments: true,
        };
      }
      return item;
    });
    this.setData({ contentList });

    const pageSize = 999;
    let comments = [];
    let commentCount = currentItem.comments;
    let apiSuccess = false;

    // 尝试从API获取评论
    try {
      const result = await apiInteraction.getCommentList(postId, page, pageSize);
      // API 成功返回（即使是空数组）
      if (result && Array.isArray(result)) {
        apiSuccess = true;
        comments = result.map(comment => ({
          id: comment.id,
          username: '用户' + comment.userId,
          content: comment.content,
          time: new Date(comment.createTime).getTime(),
          likes: 0,
          isLiked: false,
          replies: [],
          formattedTime: this.formatCommentTime(new Date(comment.createTime)),
        }));

        // 使用帖子原有的评论总数，不覆盖
        commentCount = commentCount === undefined || commentCount === null ? comments.length : commentCount;

        // 将从接口加载的评论同步到本地存储，确保后续点赞/回复能正确读取和更新
        this.saveComments(postId, comments);
      }
    } catch (error) {
      console.log('API获取评论失败，使用本地存储:', error);
    }

    // 只有API失败时才使用本地存储（仅限真实评论，不含模拟数据）
    if (!apiSuccess && comments.length === 0) {
      const storedComments = this.loadComments(postId);
      // 过滤掉模拟数据
      comments = storedComments.filter(c => !c.id || !c.id.startsWith('mock-'));
      commentCount = commentCount === undefined || commentCount === null ? comments.length : commentCount;
    }

    // API失败且本地无数据时，显示空状态（不再生成模拟数据）
    if (!apiSuccess && comments.length === 0) {
      // 不生成模拟数据，直接显示空状态
      console.log('API失败且无本地数据，显示空评论状态');
    }

    // 判断是否有更多评论
    const hasMoreComments = comments.length === pageSize;

    // 更新帖子列表中的评论数据
    const updatedContentList = this.data.contentList.map(item => {
      if (item.id === postId) {
        const existingComments = reset ? [] : (item.commentList || []);
        return {
          ...item,
          comments: commentCount,
          showComments: true,
          commentList: [...existingComments, ...comments],
          commentPage: page,
          hasMoreComments: hasMoreComments,
          isLoadingComments: false,
          replyingTo: '',
          replyingToCommentId: '',
        };
      }
      return item;
    });
    this.setData({ contentList: updatedContentList });
  },

  /**
   * 加载更多评论
   */
  loadMoreComments(e) {
    const id = e.currentTarget.dataset.id;
    const currentItem = this.data.contentList.find(item => item.id === id);
    if (!currentItem || currentItem.isLoadingComments || !currentItem.hasMoreComments) return;

    this.loadCommentsForPost(id, (currentItem.commentPage || 1) + 1, false);
  },

  clearOldMockComments() {
    try {
      const allComments = wx.getStorageSync('comments') || {};
      let changed = false;

      Object.keys(allComments).forEach(contentId => {
        const list = Array.isArray(allComments[contentId]) ? allComments[contentId] : [];
        const filtered = list.filter(c => {
          const id = c && c.id;
          return !(typeof id === 'string' && id.startsWith('mock-'));
        });
        if (filtered.length !== list.length) {
          allComments[contentId] = filtered;
          changed = true;
        }
      });

      if (changed) {
        wx.setStorageSync('comments', allComments);
      }
    } catch (e) {
      console.error('清理模拟评论失败:', e);
    }
  },

  /**
   * 生成模拟评论数据
   */
  generateMockComments(contentId) {
    const commentCount = Math.floor(Math.random() * 5) + 2;
    const comments = [];
    const now = new Date();

    for (let i = 0; i < commentCount; i++) {
      const mockComment = {
        id: `mock-${contentId}-${i}`,
        username: `评论用户${i + 1}`,
        content: `这是一条很棒的${i % 2 === 0 ? '分享' : '内容'}！`,
        time: now.getTime() - Math.floor(Math.random() * 7 * 24 * 60 * 60 * 1000),
        likes: Math.floor(Math.random() * 20),
        isLiked: false,
        replies: [],
      };
      comments.push(mockComment);
    }

    // 保存模拟评论到本地存储
    this.saveComments(contentId, comments);
    return comments;
  },

  /**
   * 从本地存储加载评论
   */
  loadComments(contentId) {
    try {
      const allComments = wx.getStorageSync('comments') || {};
      return allComments[contentId] || [];
    } catch (error) {
      console.error('加载评论失败:', error);
      return [];
    }
  },

  /**
   * 保存评论到本地存储
   */
  saveComments(contentId, comments) {
    try {
      const allComments = wx.getStorageSync('comments') || {};
      allComments[contentId] = comments;
      wx.setStorageSync('comments', allComments);
    } catch (error) {
      console.error('保存评论失败:', error);
    }
  },

  /**
   * 评论输入
   */
  onCommentInput(e) {
    const id = e.currentTarget.dataset.id;
    const value = e.detail.value;
    this.data.commentInputs[id] = value;
  },

  /**
   * 点赞/取消点赞评论
   */
  likeComment(e) {
    const contentId = e.currentTarget.dataset.contentId;
    const commentId = e.currentTarget.dataset.commentId;

    // 从本地存储加载当前评论
    const currentComments = this.loadComments(contentId);

    // 查找评论
    const commentIndex = currentComments.findIndex(comment => comment.id === commentId);
    if (commentIndex === -1) return;

    // 更新评论点赞状态
    const comment = currentComments[commentIndex];
    comment.isLiked = !comment.isLiked;
    comment.likes += comment.isLiked ? 1 : -1;

    // 保存评论到本地存储
    this.saveComments(contentId, currentComments);

    // 更新UI
    const contentList = this.data.contentList.map(item => {
      if (item.id === contentId) {
        return {
          ...item,
          commentList: currentComments,
        };
      }
      return item;
    });

    this.setData({ contentList });
  },

  /**
   * 回复评论
   */
  replyComment(e) {
    const contentId = e.currentTarget.dataset.contentId;
    const commentId = e.currentTarget.dataset.commentId;
    const username = e.currentTarget.dataset.username;

    // 更新UI，显示回复输入框
    const contentList = this.data.contentList.map(item => {
      if (item.id === contentId) {
        return {
          ...item,
          replyingTo: username,
          replyingToCommentId: commentId,
        };
      }
      return item;
    });

    this.setData({ contentList });
  },

  /**
   * 取消回复
   */
  cancelReply(e) {
    const id = e.currentTarget.dataset.id;

    // 更新UI，隐藏回复输入框
    const contentList = this.data.contentList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          replyingTo: '',
          replyingToCommentId: '',
        };
      }
      return item;
    });

    this.setData({ contentList });
  },

  /**
   * 发送回复
   */
  sendReply(e) {
    const id = e.currentTarget.dataset.id;
    const commentId = e.currentTarget.dataset.commentId;
    const content = this.data.commentInputs[id] || '';

    if (!content.trim()) {
      wx.showToast({
        title: '回复内容不能为空',
        icon: 'none',
      });
      return;
    }

    // 从本地存储加载当前评论
    const currentComments = this.loadComments(id);

    // 查找评论
    const commentIndex = currentComments.findIndex(comment => comment.id === commentId);
    if (commentIndex === -1) return;

    const now = new Date();
    const newReply = {
      id: `reply-${id}-${commentId}-${now.getTime()}`,
      username: '我',
      content: content.trim(),
      time: now.getTime(),
      replyTo: currentComments[commentIndex].username,
    };

    // 添加回复
    currentComments[commentIndex].replies = [
      ...(currentComments[commentIndex].replies || []),
      newReply,
    ];

    // 保存评论到本地存储
    this.saveComments(id, currentComments);

    // 更新UI
    const contentList = this.data.contentList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          commentList: currentComments,
          replyingTo: '',
          replyingToCommentId: '',
        };
      }
      return item;
    });

    this.setData({ contentList });
    this.data.commentInputs[id] = '';

    wx.showToast({
      title: '回复发送成功',
      icon: 'success',
      duration: 1000,
    });
  },

  /**
   * 发送评论
   */
  async sendComment(e) {
    const id = e.currentTarget.dataset.id;
    const content = this.data.commentInputs[id] || '';

    if (!content.trim()) {
      wx.showToast({
        title: '评论内容不能为空',
        icon: 'none',
      });
      return;
    }

    const now = new Date();
    let commentId = null;

    // 尝试调用API创建评论
    try {
      const result = await apiInteraction.createComment({
        postId: id,
        content: content.trim(),
      });
      if (result && result.id) {
        commentId = result.id;
      }
    } catch (error) {
      console.log('API创建评论失败，使用本地存储:', error);
    }

    // 创建评论对象
    const newComment = {
      id: commentId || `comment-${id}-${now.getTime()}`,
      username: '我',
      content: content.trim(),
      time: now.getTime(),
      likes: 0,
      isLiked: false,
      replies: [],
    };

    // 保存到本地存储
    const currentComments = this.loadComments(id);
    currentComments.push(newComment);
    this.saveComments(id, currentComments);

    // 更新列表
    const contentList = this.data.contentList.map(item => {
      if (item.id === id) {
        return {
          ...item,
          commentList: currentComments,
          comments: (item.comments || 0) + 1,
          showComments: true,
        };
      }
      return item;
    });

    this.setData({ contentList });
    this.data.commentInputs[id] = '';

    wx.showToast({
      title: '评论发送成功',
      icon: 'success',
      duration: 1000,
    });
  },

  /**
   * 去发布页面
   */
  toPublish() {
    console.log('发布按钮被点击了');
    wx.navigateTo({
      url: '/package-home/pages/interaction/publish/publish',
    });
  },

  /**
   * 下拉刷新
   */
  onPullDownRefresh() {
    this.setData({ page: 1 });
    this.loadContentList(true);
  },

  /**
   * 手动点击加载更多
   */
  loadMore() {
    // 防止重复点击
    if (this.data.loadingMore || this.data.loading || !this.data.hasMore) {
      console.log('忽略重复点击，当前状态:', { loadingMore: this.data.loadingMore, loading: this.data.loading, hasMore: this.data.hasMore });
      return;
    }
    
    console.log('开始加载更多，当前页:', this.data.page);
    this.setData({ loadingMore: true });
    
    // 保存当前滚动位置
    const query = wx.createSelectorQuery().in(this);
    query.select('.content-list').scrollOffset(function(res){
      if(res) {
        this.savedScrollTop = res.scrollTop;
      }
    }.bind(this)).exec();
    
    // 延迟一下再加载，确保UI状态更新
    setTimeout(() => {
      this.loadContentList(false).then(() => {
        this.setData({ loadingMore: false });
        console.log('加载更多完成');
      }).catch((err) => {
        this.setData({ loadingMore: false });
        console.error('加载更多失败:', err);
      });
    }, 100);
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage(res) {
    // 如果有预存的分享数据，优先使用
    if (this.data.currentShareData) {
      const shareData = this.data.currentShareData;
      // 清除预存数据
      this.setData({ currentShareData: null });
      return shareData;
    }

    // 如果是从内容项分享按钮触发
    if (res.from === 'button' && res.target && res.target.dataset && res.target.dataset.id) {
      const id = res.target.dataset.id;
      const currentItem = this.data.contentList.find(item => item.id === id);

      if (currentItem) {
        return {
          title: `${currentItem.username}的校园分享`,
          desc:
            currentItem.content.substring(0, 50) + (currentItem.content.length > 50 ? '...' : ''),
          path: `/pages/interaction/interaction?shareId=${id}`,
          imageUrl:
            currentItem.images && currentItem.images.length > 0
              ? currentItem.images[0]
              : '/images/zhixie_kaifazhe.jpg',
        };
      }
    }

    // 默认分享
    return {
      title: '校园智慧导览 - 互动体验',
      path: '/pages/interaction/interaction',
      imageUrl: '/images/zhixie_kaifazhe.jpg',
    };
  },
});
