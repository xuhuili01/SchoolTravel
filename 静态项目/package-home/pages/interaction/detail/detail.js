const apiInteraction = require('../../../../utils/api_interaction.js');
const api = require('../../../../utils/api.js');
const auth = require('../../../../utils/auth.js');
const wsCounts = require('../../../../utils/ws_counts.js');

function isDevtoolsTmpUrl(path) {
  if (typeof path !== 'string') return false;
  return /^https?:\/\/(127\.0\.0\.1|localhost):\d+\/__tmp__\//.test(path);
}

Page({
  data: {
    postId: null,
    post: {},
    comments: [],
    commentContent: '',
    replyingTo: '',
    replyingToCommentId: null,
    loading: true,
    commentPage: 1,
    commentPageSize: 10,
    hasMoreComments: true,
    isLoadingMore: false,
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

  onCountsMessage(msg) {
    if (!msg || msg.type !== 'postCounts') return;
    if (this.data.postId === null || this.data.postId === undefined) return;
    if (String(msg.postId) !== String(this.data.postId)) return;

    const post = { ...(this.data.post || {}) };

    const currentLikes = Number(post.likes || 0);
    const currentBookmarks = Number(post.bookmarks || 0);

    let abnormal = false;

    if (msg.likeCount !== undefined) {
      const incomingLikes = Number(msg.likeCount);
      // 保护：避免服务端推送异常值导致点赞数大幅回退（例如 13 -> 1）
      if (Number.isFinite(incomingLikes) && incomingLikes >= 0) {
        const allowDrop = currentLikes <= 1 ? 1 : 2;
        if (incomingLikes >= currentLikes - allowDrop) {
          post.likes = incomingLikes;
        } else {
          // 异常回退，标记需要重新拉取
          abnormal = true;
        }
      }
    }

    if (msg.bookmarkCount !== undefined) {
      const incomingBookmarks = Number(msg.bookmarkCount);
      if (Number.isFinite(incomingBookmarks) && incomingBookmarks >= 0) {
        const allowDrop = currentBookmarks <= 1 ? 1 : 2;
        if (incomingBookmarks >= currentBookmarks - allowDrop) {
          post.bookmarks = incomingBookmarks;
        } else {
          abnormal = true;
        }
      }
    }
    this.setData({ post });

    // 检测到异常计数，延迟重新拉取详情校准（防抖：3秒内只拉一次）
    if (abnormal) {
      const now = Date.now();
      if (!this._lastDetailFetchTime || now - this._lastDetailFetchTime > 3000) {
        this._lastDetailFetchTime = now;
        setTimeout(() => {
          this.loadPostDetail(this.data.postId);
        }, 100);
      }
    }
  },

  onLoad(options) {
    if (options.id) {
      this.setData({ postId: options.id });
      this.loadPostDetail(options.id);
    }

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

  async loadPostDetail(postId) {
    this.setData({ loading: true });

    try {
      const result = await apiInteraction.getPostDetailWithStatus(postId);

      if (result && result.post) {
        const postData = result.post;
        const bookmarkCount = result.bookmarkCount || 0;
        const typeTextMap = {
          text: '图文',
          video: '视频',
          question: '问答',
        };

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

        const post = {
          id: postData.id,
          authorName: postData.nickname || ('用户' + postData.userId),
          authorAvatar: postData.avatarUrl || '/images/hat.png',
          title: postData.title || '',
          content: postData.content || '',
          images: sanitizeImages(safeParseJsonArray(postData.images)),
          videos: safeParseJsonArray(postData.videos),
          likes: postData.likeCount || 0,
          bookmarks: bookmarkCount,
          comments: postData.commentCount || 0,
          views: postData.viewCount || 0,
          isLiked: result.isLiked || false,
          isBookmarked: result.isBookmarked || false,
          type: postData.type || 'text',
          typeText: typeTextMap[postData.type] || '图文',
          time: this.formatPostTime(postData.createTime),
        };

        this.setData({ post, loading: false });

        this.loadComments(postId, 1, true);
      }
    } catch (error) {
      console.error('加载帖子详情失败:', error);
      this.setData({ loading: false });
      wx.showToast({
        title: '加载失败',
        icon: 'none',
      });
    }
  },

  async loadComments(postId, page = 1, reset = false) {
    if (page === 1) {
      this.setData({ isLoadingMore: false });
    } else {
      this.setData({ isLoadingMore: true });
    }

    try {
      const result = await apiInteraction.getCommentList(
        postId,
        page,
        this.data.commentPageSize
      );

      if (result && Array.isArray(result)) {
        const newComments = result.map(comment => ({
          id: comment.id,
          username: comment.username || '用户' + comment.userId,
          avatar: comment.avatar || '/images/hat.png',
          content: comment.content,
          time: new Date(comment.createTime).getTime(),
          formattedTime: this.formatTime(new Date(comment.createTime)),
          likes: 0,
          isLiked: false,
          replies: [],
        }));

        const comments = reset ? newComments : [...this.data.comments, ...newComments];
        const hasMoreComments = result.length === this.data.commentPageSize;

        const existingCount = this.data.post && this.data.post.comments;
        const post = {
          ...this.data.post,
          comments: existingCount === undefined || existingCount === null ? comments.length : existingCount,
        };

        this.setData({
          comments,
          post,
          commentPage: page,
          hasMoreComments,
          isLoadingMore: false,
        });
      } else {
        this.setData({
          hasMoreComments: false,
          isLoadingMore: false,
        });
      }
    } catch (error) {
      console.error('加载评论失败:', error);
      this.setData({ isLoadingMore: false });
    }
  },

  loadMoreComments() {
    if (this.data.isLoadingMore || !this.data.hasMoreComments) return;
    this.loadComments(this.data.postId, this.data.commentPage + 1, false);
  },

  formatTime(date) {
    if (!date || !(date instanceof Date) || isNaN(date.getTime())) {
      return '';
    }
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
   * 格式化帖子时间（处理后端返回的ISO时间字符串）
   */
  formatPostTime(createTime) {
    if (!createTime) {
      return '';
    }
    // 处理ISO时间字符串（如：2024-01-15T10:30:00）
    const date = new Date(createTime);
    if (isNaN(date.getTime())) {
      return '';
    }
    return this.formatTime(date);
  },

  previewImage(e) {
    const index = e.currentTarget.dataset.index;
    const urls = this.data.post.images;

    wx.previewImage({
      current: urls[index],
      urls,
    });
  },

  async toggleLike() {
    if (!auth.checkLogin()) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      return;
    }

    try {
      await apiInteraction.toggleLike('post', this.data.postId);

      const post = { ...this.data.post };
      post.isLiked = !post.isLiked;
      post.likes += post.isLiked ? 1 : -1;

      this.setData({ post });

      try {
        const eventChannel = this.getOpenerEventChannel && this.getOpenerEventChannel();
        if (eventChannel && eventChannel.emit) {
          eventChannel.emit('postStatusChanged', {
            postId: this.data.postId,
            likes: post.likes,
            isLiked: post.isLiked,
            bookmarks: post.bookmarks,
            isBookmarked: post.isBookmarked,
          });
        }
      } catch (e) {
        // ignore
      }

      wx.showToast({
        title: post.isLiked ? '点赞成功' : '已取消点赞',
        icon: 'none',
      });
    } catch (error) {
      console.error('点赞操作失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none',
      });
    }
  },

  async toggleBookmark() {
    if (!auth.checkLogin()) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      return;
    }

    // 记录点击瞬间的计数快照，避免 await 期间 websocket 推送更新导致“本地+1”叠加成 +2
    const prevCount = Number((this.data.post && this.data.post.bookmarks) || 0);

    try {
      await apiInteraction.toggleBookmark(this.data.postId);

      const post = { ...this.data.post };
      post.isBookmarked = !post.isBookmarked;
      post.bookmarks = Math.max(0, prevCount + (post.isBookmarked ? 1 : -1));

      this.setData({ post });

      this.syncBookmarkStorage(this.data.postId, post.isBookmarked);

      try {
        const eventChannel = this.getOpenerEventChannel && this.getOpenerEventChannel();
        if (eventChannel && eventChannel.emit) {
          eventChannel.emit('postStatusChanged', {
            postId: this.data.postId,
            likes: post.likes,
            isLiked: post.isLiked,
            bookmarks: post.bookmarks,
            isBookmarked: post.isBookmarked,
          });
        }
      } catch (e) {
        // ignore
      }

      wx.showToast({
        title: post.isBookmarked ? '收藏成功' : '已取消收藏',
        icon: 'none',
      });
    } catch (error) {
      console.error('收藏操作失败:', error);
      wx.showToast({
        title: '操作失败',
        icon: 'none',
      });
    }
  },

  sharePost() {
    const post = this.data.post;
    const shareData = {
      title: post.title || '校园分享',
      content: post.content.substring(0, 50) + (post.content.length > 50 ? '...' : ''),
      path: `/pages/interaction/detail/detail?id=${this.data.postId}`,
      imageUrl:
        post.images && post.images.length > 0 ? post.images[0] : '/images/zhixie_kaifazhe.jpg',
    };

    getApp().globalShareData = shareData;

    wx.navigateTo({
      url: '/pages/interaction/share/share',
    });
  },

  focusCommentInput() {
    this.setData({
      commentContent: '',
      replyingTo: '',
      replyingToCommentId: null,
    });
    // 滚动到评论输入区域
    wx.pageScrollTo({
      selector: '.comment-input-bar',
      duration: 300,
    });
  },

  scrollToComments() {
    wx.pageScrollTo({
      selector: '.comments-card',
      duration: 300,
    });
  },

  onCommentInput(e) {
    this.setData({ commentContent: e.detail.value });
  },

  replyToComment(e) {
    const username = e.currentTarget.dataset.username;
    const commentId = e.currentTarget.dataset.id;

    this.setData({
      replyingTo: username,
      replyingToCommentId: commentId,
    });
  },

  cancelReply() {
    this.setData({
      replyingTo: '',
      replyingToCommentId: null,
    });
  },

  async submitComment() {
    if (!auth.checkLogin()) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      return;
    }

    const content = this.data.commentContent.trim();
    if (!content) {
      wx.showToast({
        title: '请输入评论内容',
        icon: 'none',
      });
      return;
    }

    try {
      const commentData = {
        postId: this.data.postId,
        content: content,
      };

      if (this.data.replyingToCommentId) {
        commentData.parentId = this.data.replyingToCommentId;
      }

      await apiInteraction.createComment(commentData);

      const comments = [...this.data.comments];
      const newComment = {
        id: 'comment-' + Date.now(),
        username: '我',
        avatar: '/images/hat.png',
        content: content,
        time: Date.now(),
        formattedTime: '刚刚',
        likes: 0,
        isLiked: false,
        replies: [],
      };

      if (this.data.replyingToCommentId) {
        const parentIndex = comments.findIndex(c => c.id === this.data.replyingToCommentId);
        if (parentIndex !== -1) {
          comments[parentIndex].replies = comments[parentIndex].replies || [];
          comments[parentIndex].replies.push({
            id: 'reply-' + Date.now(),
            username: '我',
            content: content,
            replyTo: this.data.replyingTo,
          });
        }
      } else {
        comments.unshift(newComment);
      }

      const post = { ...this.data.post };
      post.comments += 1;

      this.setData({
        comments,
        post,
        commentContent: '',
        replyingTo: '',
        replyingToCommentId: null,
      });

      wx.showToast({
        title: '评论成功',
        icon: 'success',
      });
    } catch (error) {
      console.error('评论失败:', error);
      wx.showToast({
        title: '评论失败',
        icon: 'none',
      });
    }
  },

  likeComment(e) {
    const commentId = e.currentTarget.dataset.id;
    const comments = this.data.comments.map(comment => {
      if (comment.id === commentId) {
        return {
          ...comment,
          isLiked: !comment.isLiked,
          likes: comment.likes + (comment.isLiked ? -1 : 1),
        };
      }
      return comment;
    });

    this.setData({ comments });
  },

  onShareAppMessage() {
    const post = this.data.post;
    return {
      title: post.title || '校园分享',
      path: `/pages/interaction/detail/detail?id=${this.data.postId}`,
      imageUrl:
        post.images && post.images.length > 0 ? post.images[0] : '/images/zhixie_kaifazhe.jpg',
    };
  },
});
