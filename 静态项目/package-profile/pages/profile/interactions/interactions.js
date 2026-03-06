// pages/profile/interactions/interactions.js
const apiInteraction = require('../../../../utils/api_interaction.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    interactionStats: {
      likes: 0,
      bookmarks: 0,
      comments: 0,
      shares: 0,
    },
    interactionTimeline: [],
    selectedDate: '',
    currentTab: 'timeline',
    allPosts: [], // 缓存所有帖子数据
  },

  /**
   * 生命周期函数--监听页面加载 - 深度优化版本
   */
  onLoad(options) {
    console.log('我的互动页面加载');
    // 直接加载真实互动数据（避免预加载导致展示“模拟内容”）
    this.loadInteractionData();
    this.setCurrentDate();
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {},

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次页面显示时都重新加载数据，确保与互动页面联动
    this.loadInteractionData();
  },

  /**
   * 处理预加载数据 - 极速加载
   */
  processPreloadData(preloadData) {
    // 预加载仅作为“提示”，实际以API/本地真实记录为准
    this.loadInteractionData();
  },

  /**
   * 转换后端时间线数据为页面展示格式
   */
  convertTimelineData(timeline) {
    const typeMap = {
      like: { text: '点赞', color: '#ff6b6b', title: '点赞了内容' },
      bookmark: { text: '收藏', color: '#ffd93d', title: '收藏了内容' },
      comment: { text: '评论', color: '#6bcf7f', title: '评论了内容' },
      post: { text: '发布', color: '#4facfe', title: '发布了内容' },
    };

    return timeline.map(item => {
      const typeInfo = typeMap[item.type] || { text: '互动', color: '#95a5a6', title: '进行了互动' };
      return {
        id: `${item.type}-${item.id}`,
        type: typeInfo.text,
        actionType: item.type,
        title: typeInfo.title,
        description: item.content ? item.content.substring(0, 50) + (item.content.length > 50 ? '...' : '') : '',
        time: this.formatTime(new Date(item.createTime)),
        timestamp: new Date(item.createTime).getTime(),
        color: typeInfo.color,
        preview: null, // 后端暂未返回图片，可后续扩展
        previewText: item.postTitle || '',
        originalData: { id: item.postId },
      };
    });
  },


  /**
   * 加载更多互动内容（分页加载）
   */
  loadMoreInteractions() {
    // 不再生成“随机模拟互动”，避免业务数据失真
    this.setData({ hasMore: false, loading: false });
  },

  getInteractionTitle(type) {
    const titleMap = {
      like: '点赞了内容',
      bookmark: '收藏了内容',
      comment: '评论了内容',
      share: '分享了内容',
    };
    return titleMap[type] || '进行了互动';
  },


  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {},

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {},

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.loadInteractionData();
    wx.stopPullDownRefresh();
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {},

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {},


  setCurrentDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    this.setData({
      selectedDate: `${year}-${month}`,
    });
  },

  /**
   * 加载互动数据 - 从API获取真实时间线数据
   */
  async loadInteractionData() {
    if (this.data.loading) return;

    this.setData({
      loading: true,
    });

    try {
      // 调用后端时间线接口获取真实互动数据
      const timeline = await apiInteraction.getUserTimeline();

      // 统计数据
      const stats = {
        likes: timeline.filter(item => item.type === 'like').length,
        bookmarks: timeline.filter(item => item.type === 'bookmark').length,
        comments: timeline.filter(item => item.type === 'comment').length,
        shares: timeline.filter(item => item.type === 'share').length,
      };

      // 转换时间线数据为页面展示格式
      const timelineItems = this.convertTimelineData(timeline);

      this.setData({
        interactionStats: stats,
        interactionTimeline: timelineItems,
        hasMore: false, // 时间线一次性加载，暂不分页
        loading: false,
      });
    } catch (error) {
      console.error('加载互动数据失败:', error);
      this.setData({
        interactionStats: { likes: 0, bookmarks: 0, comments: 0, shares: 0 },
        interactionTimeline: [],
        hasMore: false,
        loading: false,
      });
    }
  },

  /**
   * 构建互动时间轴
   */
  buildInteractionTimeline(likes, bookmarks, comments, shares, interactions) {
    const timeline = [];
    const self = this; // 保存this引用

    // 确保所有参数都是数组
    likes = Array.isArray(likes) ? likes : [];
    bookmarks = Array.isArray(bookmarks) ? bookmarks : [];
    comments = Array.isArray(comments) ? comments : [];
    shares = Array.isArray(shares) ? shares : [];
    interactions = Array.isArray(interactions) ? interactions : [];

    console.log('构建时间轴数据:', { likes, bookmarks, comments, shares, interactions });
    console.log('数据类型检查:', {
      likesType: typeof likes,
      likesLength: likes.length,
      bookmarksType: typeof bookmarks,
      bookmarksLength: bookmarks.length,
    });

    // 添加点赞记录
    likes.forEach(item => {
      if (!item || !item.content) {
        console.warn('点赞项数据不完整:', item);
        return;
      }

      timeline.push({
        id: `like_${item.id}`,
        type: '点赞',
        actionType: 'like',
        title: `点赞了 ${item.username || '用户'} 的内容`,
        description: item.content.substring(0, 50) + (item.content.length > 50 ? '...' : ''),
        time: item.likeTime || item.time,
        timestamp: new Date(item.likeTime || item.time).getTime(),
        color: '#ff6b6b',
        preview: item.images && item.images.length > 0 ? item.images[0] : null,
        previewText: item.content.substring(0, 30) + (item.content.length > 30 ? '...' : ''),
        originalData: item,
      });
    });

    // 添加收藏记录
    bookmarks.forEach(item => {
      if (!item || !item.content) {
        console.warn('收藏项数据不完整:', item);
        return;
      }

      const typeText = item.typeText || (item.type ? self.getContentTypeText(item.type) : '内容');

      timeline.push({
        id: `bookmark_${item.id}`,
        type: '收藏',
        actionType: 'bookmark',
        title: `收藏了 ${item.username || '用户'} 的${typeText}`,
        description: item.content.substring(0, 50) + (item.content.length > 50 ? '...' : ''),
        time: item.bookmarkTime || item.time,
        timestamp: new Date(item.bookmarkTime || item.time).getTime(),
        color: '#ffd93d',
        preview: item.images && item.images.length > 0 ? item.images[0] : null,
        previewText: item.content.substring(0, 30) + (item.content.length > 30 ? '...' : ''),
        originalData: item,
      });
    });

    // 添加评论记录（如果有的话）
    comments.forEach(item => {
      if (!item || !item.content) {
        console.warn('评论项数据不完整:', item);
        return;
      }

      timeline.push({
        id: `comment_${item.id}`,
        type: '评论',
        actionType: 'comment',
        title: `评论了 ${item.username || '用户'} 的内容`,
        description: item.comment || '发表了评论',
        time: item.commentTime || item.time,
        timestamp: new Date(item.commentTime || item.time).getTime(),
        color: '#6bcf7f',
        preview: item.images && item.images.length > 0 ? item.images[0] : null,
        previewText: item.content
          ? item.content.substring(0, 30) + (item.content.length > 30 ? '...' : '')
          : '',
        originalData: item,
      });
    });

    // 添加分享记录
    shares.forEach(item => {
      if (!item || !item.content) {
        console.warn('分享项数据不完整:', item);
        return;
      }

      timeline.push({
        id: `share_${item.id}`,
        type: '分享',
        actionType: 'share',
        title: `分享了 ${item.username || '用户'} 的内容`,
        description: item.content.substring(0, 50) + (item.content.length > 50 ? '...' : ''),
        time: item.shareTime || item.time,
        timestamp: new Date(item.shareTime || item.time).getTime(),
        color: '#74b9ff',
        preview: item.images && item.images.length > 0 ? item.images[0] : null,
        previewText: item.content.substring(0, 30) + (item.content.length > 30 ? '...' : ''),
        originalData: item,
      });
    });

    // 添加互动历史记录（如果有的话）
    interactions.forEach(item => {
      if (!item) {
        console.warn('互动历史项数据不完整:', item);
        return;
      }

      const typeMap = {
        like: '点赞',
        bookmark: '收藏',
        share: '分享',
        unlike: '取消点赞',
        unbookmark: '取消收藏',
      };

      timeline.push({
        id: `interaction_${item.id}`,
        type: typeMap[item.type] || '互动',
        actionType: item.type,
        title: `${typeMap[item.type] || '互动'}了内容`,
        description: item.contentTitle || '校园分享内容',
        time: item.time,
        timestamp: new Date(item.timestamp).getTime(),
        color: '#95a5a6',
        preview: null,
        previewText: item.contentTitle
          ? item.contentTitle.substring(0, 30) + (item.contentTitle.length > 30 ? '...' : '')
          : '',
        originalData: item,
      });
    });

    // 按时间戳降序排序（最新的在前）
    timeline.sort((a, b) => b.timestamp - a.timestamp);

    return timeline;
  },

  /**
   * 获取内容类型文本
   */
  getContentTypeText(type) {
    const typeMap = {
      image: '图文',
      video: '视频',
      question: '问答',
    };
    return typeMap[type] || '图文';
  },

  /**
   * 日期选择变化
   */
  onDateChange(e) {
    const selectedDate = e.detail.value;
    this.setData({
      selectedDate,
    });

    // 可以根据选择的日期过滤数据
    this.filterTimelineByDate(selectedDate);
  },

  /**
   * 根据日期过滤时间轴
   */
  filterTimelineByDate(date) {
    // 这里可以实现按日期过滤的逻辑
    console.log('按日期过滤:', date);
    // 可以重新加载数据或过滤现有数据
  },

  /**
   * 查看详情
   */
  viewDetail(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.interactionTimeline.find(i => i.id === id);

    if (item && item.originalData) {
      // 跳转到内容详情页
      wx.navigateTo({
        url: `/package-home/pages/interaction/detail/detail?id=${item.originalData.id}`,
        success: () => {
          console.log('跳转到内容详情页:', item.originalData.id);
        },
        fail: err => {
          console.log('跳转失败:', err);
          wx.showToast({
            title: '跳转失败',
            icon: 'none',
          });
        },
      });
    }
  },

  /**
   * 撤销互动
   */
  undoInteraction(e) {
    const id = e.currentTarget.dataset.id;
    const type = e.currentTarget.dataset.type;

    wx.showModal({
      title: '确认撤销',
      content: `确定要撤销这条${type === 'like' ? '点赞' : type === 'bookmark' ? '收藏' : type === 'comment' ? '评论' : '分享'}吗？`,
      success: res => {
        if (res.confirm) {
          this.performUndoInteraction(id, type);
        }
      },
    });
  },

  /**
   * 执行撤销互动操作
   */
  performUndoInteraction(id, type) {
    try {
      let storageKey = '';
      // 从ID中提取内容ID（例如：like-1 -> 1）
      const contentId = parseInt(id.replace(`${type}-`, ''));

      switch (type) {
        case 'like':
          storageKey = 'myLikes';
          break;
        case 'bookmark':
          storageKey = 'myBookmarks';
          break;
        case 'comment':
          storageKey = 'myComments';
          break;
        case 'share':
          storageKey = 'myShares';
          break;
      }

      if (storageKey) {
        const items = wx.getStorageSync(storageKey) || [];

        // 根据存储的数据类型进行不同的过滤逻辑
        let filteredItems;
        if (type === 'comment') {
          // 评论数据是对象数组，需要根据contentId过滤
          filteredItems = items.filter(item => {
            if (typeof item === 'object' && item.contentId) {
              return item.contentId !== contentId;
            }
            return true;
          });
        } else {
          // 点赞、收藏、分享数据是内容ID数组
          filteredItems = items.filter(itemId => itemId !== contentId);
        }

        wx.setStorageSync(storageKey, filteredItems);

        // 重新加载数据
        this.loadInteractionData();

        wx.showToast({
          title: '撤销成功',
          icon: 'success',
          duration: 1500,
        });
      }
    } catch (error) {
      console.error('撤销互动失败:', error);
      wx.showToast({
        title: '撤销失败',
        icon: 'none',
      });
    }
  },

  /**
   * 跳转到发现页面
   */
  goToDiscovery() {
    wx.switchTab({
      url: '/pages/interaction/interaction',
      success: () => {
        console.log('跳转到发现页面');
      },
      fail: err => {
        console.log('跳转失败:', err);
        wx.showToast({
          title: '跳转失败',
          icon: 'none',
        });
      },
    });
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
   * 跳转到我的点赞页面
   */
  goToLikes() {
    wx.navigateTo({
      url: '/package-profile/pages/profile/likes/likes',
    });
  },

  /**
   * 跳转到我的收藏页面
   */
  goToBookmarks() {
    wx.navigateTo({
      url: '/package-profile/pages/profile/bookmarks/bookmarks',
    });
  },

  /**
   * 清空所有互动记录
   */
  clearAllInteractions() {
    wx.showModal({
      title: '清空记录',
      content: '确定要清空所有互动记录吗？此操作不可恢复。',
      confirmColor: '#ef4444',
      success: res => {
        if (res.confirm) {
          try {
            // 清除本地互动相关数据
            wx.removeStorageSync('myLikes');
            wx.removeStorageSync('myBookmarks');
            wx.removeStorageSync('myComments');
            wx.removeStorageSync('myShares');

            // 重新加载数据
            this.loadInteractionData();

            wx.showToast({
              title: '已清空',
              icon: 'success',
            });
          } catch (e) {
            console.error('清空互动记录失败:', e);
            wx.showToast({
              title: '清空失败，请重试',
              icon: 'none',
            });
          }
        }
      },
    });
  },
});
