// pages/profile/bookmarks/bookmarks.js
const app = getApp();
const apiInteraction = require('../../../../utils/api_interaction.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    bookmarkedItems: [],
    allBookmarkedItems: [],
    filteredItems: [],
    currentTab: 'all',
    pageSize: 10,
    currentPage: 1,
    hasMore: true,
    loading: false,
    allPosts: [], // 缓存所有帖子数据
  },

  /**
   * 生命周期函数--监听页面加载 - 深度优化版本
   */
  onLoad(options) {
    // 直接从API加载真实数据（避免预加载ID导致展示“模拟内容”）
    this.loadBookmarkedItems();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次页面显示时重新加载数据，确保与互动页面联动
    this.loadBookmarkedItems();
  },

  /**
   * 处理预加载数据 - 极速加载
   */
  processPreloadData(bookmarkedIds) {
    // 预加载仅作为“提示”，实际以API为准
    this.loadBookmarkedItems();
  },

  /**
   * 加载更多收藏内容（分页加载）
   */
  loadMoreBookmarkedItems() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({
      loading: true,
    });

    try {
      const { allBookmarkedItems, pageSize, currentPage, bookmarkedItems, currentTab } =
        this.data;
      const nextPage = currentPage + 1;
      const nextItems = allBookmarkedItems.slice((nextPage - 1) * pageSize, nextPage * pageSize);
      const updatedItems = [...bookmarkedItems, ...nextItems];

      this.setData({
        bookmarkedItems: updatedItems,
        filteredItems: this.filterItemsByTab(updatedItems, currentTab),
        currentPage: nextPage,
        hasMore: nextPage * pageSize < allBookmarkedItems.length,
        loading: false,
      });
    } catch (error) {
      console.error('加载更多收藏内容失败:', error);
      this.setData({
        loading: false,
      });
    }
  },

  /**
   * 加载收藏内容 - 从API获取真实数据
   */
  async loadBookmarkedItems() {
    if (this.data.loading) return;

    this.setData({
      loading: true,
    });

    try {
      // 从本地存储读取收藏时间映射，优先使用用户本机的真实收藏时间
      let bookmarkTimeMap = {};
      try {
        const myBookmarks = wx.getStorageSync('myBookmarks') || [];
        myBookmarks.forEach(bookmarkItem => {
          const contentId =
            typeof bookmarkItem === 'object' && bookmarkItem.contentId
              ? bookmarkItem.contentId
              : bookmarkItem;
          const time =
            typeof bookmarkItem === 'object' && bookmarkItem.time ? bookmarkItem.time : null;
          if (contentId && time) {
            bookmarkTimeMap[contentId] = new Date(time);
          }
        });
      } catch (e) {
        console.error('读取本地收藏时间失败:', e);
        bookmarkTimeMap = {};
      }

      // 从API获取用户收藏的帖子
      const result = await apiInteraction.getUserBookmarks();

      if (result && Array.isArray(result) && result.length > 0) {
        // 转换数据格式（与互动页面保持一致）
        const bookmarkedItems = result.map(item => {
          const postTime = new Date(item.createTime);
          // 收藏时间优先级：
          // 1. 本地存储中的收藏时间（用户本机刚刚收藏的时间）
          // 2. 后端返回的收藏时间字段（bookmarkTime / bookmarkCreateTime / interactionTime）
          // 3. 帖子创建时间
          const localBookmarkTime = bookmarkTimeMap[item.id];
          const rawBookmarkTime =
            item.bookmarkTime || item.bookmarkCreateTime || item.interactionTime;
          const bookmarkTimeDate = localBookmarkTime
            ? localBookmarkTime
            : rawBookmarkTime
            ? new Date(rawBookmarkTime)
            : postTime;

          return {
            id: item.id,
            username: '用户' + item.userId,
            avatar: '/images/hat.png',
            time: this.formatTime(postTime),
            content: item.content,
            title: item.title,
            likes: item.likeCount || 0,
            comments: item.commentCount || 0,
            views: item.viewCount || 0,
            isLiked: false,
            isBookmarked: true,
            showComments: false,
            commentList: [],
            images: item.images ? JSON.parse(item.images) : [],
            videos: item.videos ? JSON.parse(item.videos) : [],
            type: item.type,
            typeText: this.getContentTypeText(item.type || 'image'),
            // 收藏时间：用于展示
            bookmarkTime: this.formatBookmarkTime(bookmarkTimeDate),
            // 原始时间：用于本地缓存
            bookmarkTimeRaw: bookmarkTimeDate.toISOString(),
          };
        });

        const pageSize = this.data.pageSize;
        const firstPageItems = bookmarkedItems.slice(0, pageSize);
        this.setData({
          allBookmarkedItems: bookmarkedItems,
          bookmarkedItems: firstPageItems,
          filteredItems: this.filterItemsByTab(firstPageItems, this.data.currentTab),
          currentPage: 1,
          hasMore: bookmarkedItems.length > pageSize,
          loading: false,
        });

        // 保存到本地存储作为备用（使用真实的收藏时间）
        const bookmarkIds = bookmarkedItems.map(item => ({
          contentId: item.id,
          time: item.bookmarkTimeRaw || new Date().toISOString(),
        }));
        wx.setStorageSync('myBookmarks', bookmarkIds);
      } else {
        // API无数据时尝试从本地存储加载
        this.loadFromLocalStorage();
      }
    } catch (error) {
      console.error('加载收藏内容失败:', error);
      // API失败时从本地存储加载
      this.loadFromLocalStorage();
    }
  },

  /**
   * 从本地存储加载收藏数据
   */
  loadFromLocalStorage() {
    try {
      const myBookmarks = wx.getStorageSync('myBookmarks') || [];

      if (myBookmarks.length === 0) {
        this.setData({
          bookmarkedItems: [],
          filteredItems: [],
          hasMore: false,
          loading: false,
        });
        return;
      }

      // 从API获取所有帖子数据
      apiInteraction
        .getPostList()
        .then(result => {
          if (!result || !Array.isArray(result)) {
            this.setData({
              bookmarkedItems: [],
              filteredItems: [],
              hasMore: false,
              loading: false,
            });
            return;
          }

          // 转换数据格式
          const contentList = result.map(item => ({
            id: item.id,
            username: '用户' + item.userId,
            avatar: '/images/hat.png',
            time: this.formatTime(new Date(item.createTime)),
            content: item.content,
            title: item.title,
            likes: item.likeCount || 0,
            comments: item.commentCount || 0,
            views: item.viewCount || 0,
            isLiked: false,
            isBookmarked: true,
            showComments: false,
            commentList: [],
            images: item.images ? JSON.parse(item.images) : [],
            videos: item.videos ? JSON.parse(item.videos) : [],
            type: item.type,
          }));

          // 过滤出已收藏的内容
          const bookmarkedItems = [];
          myBookmarks.forEach(bookmarkItem => {
            const contentId =
              typeof bookmarkItem === 'object' && bookmarkItem.contentId
                ? bookmarkItem.contentId
                : bookmarkItem;
            const item = contentList.find(content => content.id === contentId);
            if (item) {
              const bookmarkTime =
                typeof bookmarkItem === 'object' && bookmarkItem.time
                  ? this.formatBookmarkTime(new Date(bookmarkItem.time))
                  : this.formatBookmarkTime(new Date(item.createTime));

              bookmarkedItems.push({
                ...item,
                bookmarkTime: bookmarkTime,
                type: item.type || 'image',
                typeText: this.getContentTypeText(item.type || 'image'),
              });
            }
          });

          this.setData({
            allBookmarkedItems: bookmarkedItems,
            bookmarkedItems: bookmarkedItems.slice(0, this.data.pageSize),
            filteredItems: this.filterItemsByTab(
              bookmarkedItems.slice(0, this.data.pageSize),
              this.data.currentTab,
            ),
            currentPage: 1,
            hasMore: bookmarkedItems.length > this.data.pageSize,
            loading: false,
          });
        })
        .catch(() => {
          this.setData({
            bookmarkedItems: [],
            filteredItems: [],
            allBookmarkedItems: [],
            currentPage: 1,
            hasMore: false,
            loading: false,
          });
        });
    } catch (error) {
      console.error('从本地存储加载失败:', error);
      this.setData({
        bookmarkedItems: [],
        filteredItems: [],
        allBookmarkedItems: [],
        currentPage: 1,
        hasMore: false,
        loading: false,
      });
    }
  },

  /**
   * 格式化收藏时间
   */
  formatBookmarkTime(date) {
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
   * 格式化时间显示（与互动页面保持一致）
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
   * 获取类型文本
   */
  getTypeText(type) {
    const typeMap = {
      content: '内容',
      place: '地点',
    };
    return typeMap[type] || '内容';
  },

  /**
   * 切换标签
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      currentTab: tab,
    });
    this.filterItems(tab);
  },

  /**
   * 筛选内容
   */
  filterItems(tab) {
    let filteredItems = this.data.bookmarkedItems;

    if (tab !== 'all') {
      filteredItems = filteredItems.filter(item => {
        const matchesType = item.type === tab;
        console.log(
          `筛选项: ${item.id}, 类型: ${item.type}, 目标类型: ${tab}, 匹配: ${matchesType}`,
        );
        return matchesType;
      });
    }

    console.log(`筛选结果: ${tab} 类型, 共 ${filteredItems.length} 项`);

    this.setData({
      filteredItems,
    });
  },

  /**
   * 根据标签筛选内容（辅助函数）
   */
  filterItemsByTab(items, tab) {
    if (tab === 'all') {
      return items;
    }

    return items.filter(item => {
      const matchesType = item.type === tab;
      console.log(`筛选项: ${item.id}, 类型: ${item.type}, 目标类型: ${tab}, 匹配: ${matchesType}`);
      return matchesType;
    });
  },

  /**
   * 查看内容详情
   */
  viewContentDetail(e) {
    const id = e.currentTarget.dataset.id;
    console.log('查看内容详情:', id);

    if (!id) {
      wx.showToast({
        title: '内容不存在',
        icon: 'none',
      });
      return;
    }

    wx.navigateTo({
      url: `/package-home/pages/interaction/detail/detail?id=${id}`,
      fail: err => {
        console.error('跳转详情页失败:', err);
        wx.showToast({
          title: '跳转失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 移除收藏
   */
  async removeBookmark(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    const index = e.currentTarget.dataset.index;
    const item = this.data.bookmarkedItems.find(item => item.id === id);

    if (!item) return;

    wx.showModal({
      title: '移除收藏',
      content: '确定要移除这条收藏吗？',
      success: async res => {
        if (res.confirm) {
          let success = false;

          // 尝试调用API取消收藏
          try {
            await apiInteraction.toggleBookmark(id);
            success = true;
          } catch (error) {
            console.log('API取消收藏失败，使用本地存储:', error);
            // API失败时使用本地存储
            success = false;
          }

          // 更新本地存储
          let myBookmarks = wx.getStorageSync('myBookmarks') || [];
          myBookmarks = myBookmarks.filter(bookmarkItem => {
            if (typeof bookmarkItem === 'object' && bookmarkItem.contentId) {
              return bookmarkItem.contentId !== id;
            }
            return bookmarkItem !== id;
          });
          wx.setStorageSync('myBookmarks', myBookmarks);

          // 从当前列表中移除
          const { bookmarkedItems, filteredItems } = this.data;
          bookmarkedItems.splice(index || 0, 1);
          filteredItems.splice(index || 0, 1);

          this.setData({
            bookmarkedItems,
            filteredItems,
          });

          // 更新互动页面的收藏状态
          const pages = getCurrentPages();
          const interactionPage = pages.find(
            page => page.route === 'pages/interaction/interaction',
          );
          if (interactionPage && interactionPage.updateBookmarkStatus) {
            interactionPage.updateBookmarkStatus(id, false);
          }

          wx.showToast({
            title: '已移除收藏',
            icon: 'success',
            duration: 1500,
          });
        }
      },
    });
  },

  /**
   * 分享内容
   */
  shareItem(e) {
    const id = e.currentTarget.dataset.id;
    const item = this.data.bookmarkedItems.find(item => item.id === id);

    if (!item) return;

    console.log('分享收藏内容:', item);

    // 构建分享数据
    const shareData = {
      title: `${item.username}的校园分享`,
      content: item.content.substring(0, 50) + (item.content.length > 50 ? '...' : ''),
      path: `/pages/interaction/interaction?shareId=${id}`,
      imageUrl:
        item.images && item.images.length > 0 ? item.images[0] : '/images/zhixie_kaifazhe.jpg',
    };

    // 使用全局数据传递
    getApp().globalShareData = shareData;

    // 跳转到分享页面
    wx.navigateTo({
      url: '/pages/interaction/share/share',
      success: () => {
        console.log('跳转到分享页面');
      },
      fail: err => {
        console.log('跳转失败:', err);
        wx.showToast({
          title: '跳转失败，请重试',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 前往发现页面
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
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    this.loadBookmarkedItems();
    wx.stopPullDownRefresh();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '我的收藏 - 校园智慧导览',
      path: '/pages/profile/bookmarks/bookmarks',
      imageUrl: '/images/zhixie_up.jpg',
    };
  },
});
