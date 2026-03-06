// pages/profile/likes/likes.js
const app = getApp();
const apiInteraction = require('../../../../utils/api_interaction.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    likedItems: [],
    allLikedItems: [],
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
    this.loadLikedItems();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 每次页面显示时重新加载数据，确保与互动页面联动
    this.loadLikedItems();
  },

  /**
   * 处理预加载数据 - 极速加载
   */
  processPreloadData(likedIds) {
    // 预加载仅作为“提示”，实际以API为准
    this.loadLikedItems();
  },

  /**
   * 加载更多点赞内容（分页加载）
   */
  loadMoreLikedItems() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({
      loading: true,
    });

    try {
      const { allLikedItems, pageSize, currentPage, likedItems } = this.data;
      const nextPage = currentPage + 1;
      const nextItems = allLikedItems.slice((nextPage - 1) * pageSize, nextPage * pageSize);

      this.setData({
        likedItems: [...likedItems, ...nextItems],
        currentPage: nextPage,
        hasMore: nextPage * pageSize < allLikedItems.length,
        loading: false,
      });
    } catch (error) {
      console.error('加载更多点赞内容失败:', error);
      this.setData({
        loading: false,
      });
    }
  },

  /**
   * 加载点赞内容 - 从API获取真实数据
   */
  async loadLikedItems() {
    if (this.data.loading) return;

    this.setData({
      loading: true,
    });

    try {
      // 从API获取用户点赞的帖子
      const result = await apiInteraction.getUserLikes();

      if (result && Array.isArray(result) && result.length > 0) {
        // 先从本地存储读取点赞时间映射，优先使用本地记录的“点赞时刻”
        let likeTimeMap = {};
        try {
          const myLikes = wx.getStorageSync('myLikes') || [];
          myLikes.forEach(likeItem => {
            const contentId =
              typeof likeItem === 'object' && likeItem.contentId
                ? likeItem.contentId
                : likeItem;
            const time =
              typeof likeItem === 'object' && likeItem.time ? likeItem.time : null;
            if (contentId && time) {
              likeTimeMap[contentId] = new Date(time);
            }
          });
        } catch (e) {
          console.error('读取本地点赞时间失败:', e);
          likeTimeMap = {};
        }

        // 转换数据格式（与互动页面保持一致）
        const contentList = result.map(item => {
          const postTime = new Date(item.createTime);
          // 点赞时间优先级：
          // 1. 本地存储中的点赞时间（用户本机刚刚点赞的时间）
          // 2. 后端返回的点赞时间字段（likeTime / likeCreateTime / interactionTime）
          // 3. 帖子创建时间
          const localLikeTime = likeTimeMap[item.id];
          const rawLikeTime = item.likeTime || item.likeCreateTime || item.interactionTime;
          const likeTimeDate = localLikeTime
            ? localLikeTime
            : rawLikeTime
            ? new Date(rawLikeTime)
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
            isLiked: true, // 在点赞页面，默认都是已点赞的
            isBookmarked: false,
            showComments: false,
            commentList: [],
            images: item.images ? JSON.parse(item.images) : [],
            videos: item.videos ? JSON.parse(item.videos) : [],
            type: item.type,
            // 点赞时间：用于展示和本地缓存
            likeTime: this.formatLikeTime(likeTimeDate),
            likeTimeRaw: likeTimeDate.toISOString(),
            likeTimestamp: likeTimeDate.getTime(),
          };
        });

        // 按点赞时间倒序排序（最新点赞在最上面）
        contentList.sort((a, b) => (b.likeTimestamp || 0) - (a.likeTimestamp || 0));

        const pageSize = this.data.pageSize;
        this.setData({
          allLikedItems: contentList,
          likedItems: contentList.slice(0, pageSize),
          currentPage: 1,
          hasMore: contentList.length > pageSize,
          loading: false,
        });

        // 保存到本地存储作为备用
        const likedIds = contentList.map(item => ({
          contentId: item.id,
          time: item.likeTimeRaw,
        }));
        wx.setStorageSync('myLikes', likedIds);
      } else {
        // API无数据时尝试从本地存储加载
        this.loadFromLocalStorage();
      }
    } catch (error) {
      console.error('加载点赞内容失败:', error);
      // API失败时从本地存储加载
      this.loadFromLocalStorage();
    }
  },

  /**
   * 从本地存储加载点赞数据
   */
  loadFromLocalStorage() {
    try {
      // 从本地存储获取点赞数据
      const myLikes = wx.getStorageSync('myLikes') || [];

      if (myLikes.length === 0) {
        this.setData({
          likedItems: [],
          hasMore: false,
          loading: false,
        });
        return;
      }

      // 从API获取所有帖子数据（与互动页面使用相同的数据源）
      apiInteraction
        .getPostList()
        .then(result => {
          if (!result || !Array.isArray(result)) {
            this.setData({
              likedItems: [],
              hasMore: false,
              loading: false,
            });
            return;
          }

          // 转换数据格式（与互动页面保持一致）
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
            isLiked: true,
            isBookmarked: false,
            showComments: false,
            commentList: [],
            images: item.images ? JSON.parse(item.images) : [],
            videos: item.videos ? JSON.parse(item.videos) : [],
            type: item.type,
          }));

          // 过滤出已点赞的内容（兼容对象格式和简单ID格式）
          const likedItems = [];
          myLikes.forEach(likeItem => {
            const contentId =
              typeof likeItem === 'object' && likeItem.contentId ? likeItem.contentId : likeItem;
            const item = contentList.find(content => content.id === contentId);
            if (item) {
              const likeTimeDate =
                typeof likeItem === 'object' && likeItem.time
                  ? new Date(likeItem.time)
                  : new Date(item.createTime);
              const likeTime =
                typeof likeItem === 'object' && likeItem.time
                  ? this.formatLikeTime(likeTimeDate)
                  : this.formatLikeTime(likeTimeDate);

              likedItems.push({
                ...item,
                likeTime: likeTime,
                likeTimestamp: likeTimeDate.getTime(),
              });
            }
          });

          // 按点赞时间倒序排序
          likedItems.sort((a, b) => (b.likeTimestamp || 0) - (a.likeTimestamp || 0));

          const pageSize = this.data.pageSize;
          this.setData({
            allLikedItems: likedItems,
            likedItems: likedItems.slice(0, pageSize),
            currentPage: 1,
            hasMore: likedItems.length > pageSize,
            loading: false,
          });
        })
        .catch(() => {
          this.setData({
            likedItems: [],
            allLikedItems: [],
            currentPage: 1,
            hasMore: false,
            loading: false,
          });
        });
    } catch (error) {
      console.error('从本地存储加载失败:', error);
      this.setData({
        likedItems: [],
        allLikedItems: [],
        currentPage: 1,
        hasMore: false,
        loading: false,
      });
    }
  },

  /**
   * 格式化点赞时间
   */
  formatLikeTime(date) {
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
   * 取消点赞
   */
  async unlikeItem(e) {
    const id = parseInt(e.currentTarget.dataset.id);
    const index = e.currentTarget.dataset.index;
    const item = this.data.likedItems.find(item => item.id === id);

    if (!item) return;

    wx.showModal({
      title: '取消点赞',
      content: '确定要取消对这条内容的点赞吗？',
      success: async res => {
        if (res.confirm) {
          // 尝试调用API取消点赞
          try {
            await apiInteraction.toggleLike('post', id);
          } catch (error) {
            console.log('API取消点赞失败，使用本地存储:', error);
          }

          // 更新本地存储
          let myLikes = wx.getStorageSync('myLikes') || [];
          myLikes = myLikes.filter(likeItem => {
            if (typeof likeItem === 'object' && likeItem.contentId) {
              return likeItem.contentId !== id;
            }
            return likeItem !== id;
          });
          wx.setStorageSync('myLikes', myLikes);

          // 从当前列表中移除
          const { likedItems } = this.data;
          likedItems.splice(index || 0, 1);

          this.setData({ likedItems });

          // 更新互动页面的点赞状态
          const pages = getCurrentPages();
          const interactionPage = pages.find(
            page => page.route === 'pages/interaction/interaction',
          );
          if (interactionPage && interactionPage.updateLikeStatus) {
            interactionPage.updateLikeStatus(id, false);
          }

          wx.showToast({
            title: '已取消点赞',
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
    const item = this.data.likedItems.find(item => item.id === id);

    if (!item) return;

    console.log('分享内容:', item);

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
    this.loadLikedItems();
    wx.stopPullDownRefresh();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '我的点赞 - 校园智慧导览',
      path: '/pages/profile/likes/likes',
      imageUrl: '/images/zhixie_up.jpg',
    };
  },
});
