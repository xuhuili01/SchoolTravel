// pages/profile/posts/posts.js
const apiInteraction = require('../../../../utils/api_interaction.js');
const auth = require('../../../../utils/auth.js');

Page({
  data: {
    posts: [],
    hasMore: false,
    refreshing: false,
    showActions: false,
    selectedPostId: null,
    selectedPostIndex: null,
    loading: false,
  },

  async loadLikeAndBookmarkStatus() {
    if (!auth.checkLogin()) return;

    const posts = Array.isArray(this.data.posts) ? [...this.data.posts] : [];
    if (posts.length === 0) return;

    for (let i = 0; i < posts.length; i++) {
      const p = posts[i];
      if (!p || !p.id) continue;

      try {
        const [likeStatus, bookmarkStatus] = await Promise.all([
          apiInteraction.getLikeStatus('post', p.id),
          apiInteraction.getBookmarkStatus(p.id),
        ]);

        posts[i] = {
          ...p,
          isLiked: !!(likeStatus && likeStatus.isLiked),
          isBookmarked: !!(bookmarkStatus && bookmarkStatus.isBookmarked),
        };
      } catch (e) {
        // ignore
      }
    }

    this.setData({ posts });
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
      if (!hasBookmark) {
        myBookmarks.push({
          contentId: normalizedId,
          time: new Date().toISOString(),
        });
      }
    } else {
      myBookmarks = myBookmarks.filter(item => {
        if (typeof item === 'object' && item && item.contentId != null) {
          return Number(item.contentId) !== normalizedId;
        }
        return Number(item) !== normalizedId;
      });
    }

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

  onLoad(options) {
    console.log('我的发布页面加载');
    this.loadMyPosts();
  },

  onShow() {
    // 页面显示时重新加载数据，确保与发布内容同步
    this.loadMyPosts();
  },

  /**
   * 加载我的发布内容
   */
  async loadMyPosts() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    try {
      const currentUser = this.getCurrentUser();
      // 从API获取用户发布的帖子
      const result = await apiInteraction.getUserPosts();

      if (result && Array.isArray(result) && result.length > 0) {
        // 转换数据格式
        const myPosts = result.map(item => ({
          id: item.id,
          title: item.title,
          content: item.content,
          type: item.type,
          username: '我',
          avatar: item.avatarUrl || currentUser.avatarUrl || '/images/hat.png',
          time: this.formatTime(new Date(item.createTime)),
          likes: item.likeCount || 0,
          bookmarks: item.bookmarkCount || 0,
          comments: item.commentCount || 0,
          shares: item.shareCount || 0,
          views: item.viewCount || 0,
          isLiked: item.isLiked || false,
          isBookmarked: item.isBookmarked || false,
          images: item.images ? JSON.parse(item.images) : [],
          timestamp: new Date(item.createTime).getTime(),
        }));

        // 按时间倒序排列
        myPosts.sort((a, b) => b.timestamp - a.timestamp);

        this.setData({
          posts: myPosts,
          hasMore: false,
          loading: false,
        });

        await this.loadLikeAndBookmarkStatus();
      } else {
        // API无数据时直接显示空态（不再使用本地模拟数据兜底）
        this.setData({
          posts: [],
          hasMore: false,
          loading: false,
        });
      }

      console.log('加载我的发布内容成功:', this.data.posts.length);
    } catch (error) {
      console.error('加载我的发布内容失败:', error);
      // API失败时直接显示空态（不再使用本地模拟数据兜底）
      this.setData({
        posts: [],
        hasMore: false,
        loading: false,
      });
      wx.showToast({
        title: '加载失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 获取当前用户信息
   */
  getCurrentUser() {
    const userInfo = auth.getUserInfo() || {};
    return {
      nickName: userInfo.nickName || userInfo.nickname || '',
      nickname: userInfo.nickname || userInfo.nickName || '',
      avatarUrl: userInfo.avatarUrl || '',
    };
  },

  /**
   * 下拉刷新
   */
  onRefresh() {
    this.setData({ refreshing: true });

    setTimeout(() => {
      this.loadMyPosts();
      this.setData({ refreshing: false });

      wx.showToast({
        title: '刷新成功',
        icon: 'success',
      });
    }, 1000);
  },

  /**
   * 跳转到发布页面
   */
  goToPublish() {
    wx.navigateTo({
      url: '/package-home/pages/interaction/publish/publish',
    });
  },

  /**
   * 查看帖子详情
   */
  viewPostDetail(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    wx.navigateTo({
      url: `/package-home/pages/interaction/detail/detail?id=${id}`,
      success: res => {
        const eventChannel = res && res.eventChannel;
        if (!eventChannel || !eventChannel.on) return;
        eventChannel.on('postStatusChanged', payload => {
          if (!payload || String(payload.postId) !== String(id)) return;

          const posts = (this.data.posts || []).map(p => {
            if (String(p.id) !== String(id)) return p;
            return {
              ...p,
              likes: payload.likes !== undefined ? payload.likes : p.likes,
              isLiked: payload.isLiked !== undefined ? payload.isLiked : p.isLiked,
              bookmarks: payload.bookmarks !== undefined ? payload.bookmarks : p.bookmarks,
              isBookmarked:
                payload.isBookmarked !== undefined ? payload.isBookmarked : p.isBookmarked,
            };
          });
          this.setData({ posts });
        });
      },
    });
  },

  /**
   * 显示操作菜单
   */
  showActionSheet(e) {
    const { id, index } = e.currentTarget.dataset;
    this.setData({
      showActions: true,
      selectedPostId: id,
      selectedPostIndex: index,
    });
  },

  /**
   * 隐藏操作菜单
   */
  hideActionSheet() {
    this.setData({
      showActions: false,
      selectedPostId: null,
      selectedPostIndex: null,
    });
  },

  /**
   * 编辑帖子
   */
  editPost() {
    const { selectedPostId } = this.data;
    if (!selectedPostId) return;

    wx.navigateTo({
      url: `/package-home/pages/interaction/publish/publish?id=${selectedPostId}`,
    });

    this.hideActionSheet();
  },

  /**
   * 删除帖子
   */
  deletePost() {
    const { selectedPostId, selectedPostIndex, posts } = this.data;
    if (!selectedPostId) return;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除这篇内容吗？删除后无法恢复。',
      confirmColor: '#ff4757',
      success: res => {
        if (res.confirm) {
          this.performDelete(selectedPostId, selectedPostIndex);
        }
        this.hideActionSheet();
      },
    });
  },

  /**
   * 执行删除操作
   */
  async performDelete(postId, postIndex) {
    try {
      // 尝试调用API删除
      await apiInteraction.deletePost(postId);

      // 更新页面数据
      const { posts } = this.data;
      posts.splice(postIndex, 1);
      this.setData({ posts });

      wx.showToast({
        title: '删除成功',
        icon: 'success',
      });

      console.log('删除帖子成功:', postId);
    } catch (error) {
      console.error('API删除失败，尝试本地删除:', error);

      wx.showToast({
        title: '删除失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 点赞/取消点赞
   */
  async toggleLike(e) {
    if (!auth.checkLogin()) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const id = e.currentTarget.dataset.id;
    const index = e.currentTarget.dataset.index;
    if (!id) return;

    const { posts } = this.data;
    const post = posts[index];
    if (!post) return;

    // 先调API，成功后更新UI
    try {
      const result = await apiInteraction.toggleLike('post', id);
      const newIsLiked = !post.isLiked;
      const newLikes = newIsLiked ? (post.likes || 0) + 1 : Math.max(0, (post.likes || 0) - 1);

      posts[index] = {
        ...post,
        isLiked: newIsLiked,
        likes: newLikes,
      };

      this.setData({ posts });

      wx.showToast({
        title: newIsLiked ? '点赞成功' : '已取消点赞',
        icon: 'none',
      });
    } catch (error) {
      console.error('点赞失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 收藏/取消收藏
   */
  async toggleBookmark(e) {
    if (!auth.checkLogin()) {
      wx.showToast({ title: '请先登录', icon: 'none' });
      return;
    }

    const id = e.currentTarget.dataset.id;
    const index = e.currentTarget.dataset.index;
    if (!id) return;

    this._bookmarkingMap = this._bookmarkingMap || {};
    const guardKey = String(id);
    if (this._bookmarkingMap[guardKey]) return;
    this._bookmarkingMap[guardKey] = true;

    const { posts } = this.data;
    const post = posts[index];
    if (!post) return;

    // 先调API，成功后更新UI
    try {
      const result = await apiInteraction.toggleBookmark(id);
      const newIsBookmarked = !post.isBookmarked;
      const newBookmarks = Math.max(
        0,
        (post.bookmarks || 0) + (newIsBookmarked ? 1 : -1)
      );

      posts[index] = {
        ...post,
        isBookmarked: newIsBookmarked,
        bookmarks: newBookmarks,
      };

      this.setData({ posts });

      this.syncBookmarkStorage(id, newIsBookmarked);

      wx.showToast({
        title: newIsBookmarked ? '收藏成功' : '已取消收藏',
        icon: 'none',
      });
    } catch (error) {
      console.error('收藏失败:', error);
      wx.showToast({
        title: '操作失败，请重试',
        icon: 'none',
      });
    } finally {
      this._bookmarkingMap[guardKey] = false;
    }
  },

  /**
   * 查看评论
   */
  viewComments(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    this.viewPostDetail({ currentTarget: { dataset: { id } } });
  },

  /**
   * 分享帖子
   */
  sharePost(e) {
    const id = e.currentTarget.dataset.id;
    if (!id) return;
    this.viewPostDetail({ currentTarget: { dataset: { id } } });
  },

  /**
   * 预览图片
   */
  previewImage(e) {
    const { index, urls } = e.currentTarget.dataset;

    wx.previewImage({
      current: urls[index],
      urls: urls,
    });
  },

  /**
   * 页面卸载
   */
  onUnload() {
    this.hideActionSheet();
  },
});
