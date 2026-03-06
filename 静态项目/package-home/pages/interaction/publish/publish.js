// pages/interaction/publish/publish.js
const api = require('../../../../utils/api.js');
const apiInteraction = require('../../../../utils/api_interaction.js');
const auth = require('../../../../utils/auth.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 内容类型
    contentType: 'text', // text, video, question

    // 内容数据
    title: '',
    content: '',
    images: [],
    videoUrl: '',

    // 问答相关
    questionTags: ['学习问题', '生活求助', '活动咨询', '校园建议', '其他'],
    selectedTag: '',

    // 发布选项
    isAnonymous: false,

    // 发布状态
    isPublishing: false,
    showSuccess: false,

    // 用户信息
    userInfo: null,

    // 编辑模式
    isEditMode: false,
    editingPostId: null,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 获取用户信息
    this.getUserInfo();

    if (options && options.id) {
      this.setData({
        isEditMode: true,
        editingPostId: options.id,
      });
      this.loadPostForEdit(options.id);
    }
  },

  async loadPostForEdit(postId) {
    try {
      const result = await apiInteraction.getPostDetail(postId);
      if (!result) return;

      const images = result.images ? JSON.parse(result.images) : [];
      const videos = result.videos ? JSON.parse(result.videos) : [];
      const videoUrl = Array.isArray(videos) && videos.length > 0 ? videos[0] : '';

      this.setData({
        contentType: result.type || 'text',
        title: result.title || '',
        content: result.content || '',
        images: Array.isArray(images) ? images : [],
        videoUrl: videoUrl,
        selectedTag: result.tag || '',
      });
    } catch (error) {
      console.error('加载编辑内容失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none',
      });
    }
  },

  isDevtoolsTmpUrl(path) {
    if (typeof path !== 'string') return false;
    return /^https?:\/\/(127\.0\.0\.1|localhost):\d+\/__tmp__\//.test(path);
  },

  isRemoteUrl(path) {
    if (typeof path !== 'string') return false;
    if (this.isDevtoolsTmpUrl(path)) return false;
    return path.startsWith('http://') || path.startsWith('https://');
  },

  async downloadToTempFile(url) {
    return new Promise((resolve, reject) => {
      wx.downloadFile({
        url,
        success: res => {
          if (res && res.statusCode === 200 && res.tempFilePath) {
            resolve(res.tempFilePath);
          } else {
            reject(res);
          }
        },
        fail: reject,
      });
    });
  },

  /**
   * 获取用户信息
   */
  getUserInfo() {
    try {
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.setData({
          userInfo: {
            ...userInfo,
            nickName: userInfo.nickName || userInfo.nickname,
            nickname: userInfo.nickname || userInfo.nickName,
          },
        });
      } else {
        // 如果没有用户信息，使用默认信息
        this.setData({
          userInfo: {
            nickName: '校园用户',
            avatarUrl: '/images/users.png',
          },
        });
      }
    } catch (error) {
      console.error('获取用户信息失败:', error);
    }
  },

  /**
   * 设置内容类型
   */
  setContentType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      contentType: type,
      // 切换类型时清空相关数据
      images: type === 'text' ? this.data.images : [],
      videoUrl: type === 'video' ? this.data.videoUrl : '',
      selectedTag: type === 'question' ? this.data.selectedTag : '',
    });
  },

  /**
   * 标题输入处理
   */
  onTitleInput(e) {
    this.setData({ title: e.detail.value });
  },

  /**
   * 内容输入处理
   */
  onContentInput(e) {
    this.setData({ content: e.detail.value });
  },

  /**
   * 选择图片
   */
  chooseImage() {
    if (this.data.images.length >= 9) {
      wx.showToast({
        title: '最多只能上传9张图片',
        icon: 'none',
      });
      return;
    }

    wx.chooseMedia({
      count: 9 - this.data.images.length,
      mediaType: ['image'],
      sourceType: ['album', 'camera'],
      maxDuration: 30,
      camera: 'back',
      success: res => {
        const newImages = res.tempFiles.map(file => file.tempFilePath);
        this.setData({
          images: [...this.data.images, ...newImages],
        });
      },
      fail: error => {
        wx.showToast({
          title: '选择图片失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 删除图片
   */
  deleteImage(e) {
    const index = e.currentTarget.dataset.index;
    const images = [...this.data.images];
    images.splice(index, 1);
    this.setData({ images });
  },

  /**
   * 选择视频
   */
  chooseVideo() {
    wx.chooseMedia({
      count: 1,
      mediaType: ['video'],
      sourceType: ['album', 'camera'],
      maxDuration: 60,
      camera: 'back',
      success: res => {
        if (res.tempFiles && res.tempFiles.length > 0) {
          const videoFile = res.tempFiles[0];

          // 检查文件大小（50MB限制）
          if (videoFile.size > 50 * 1024 * 1024) {
            wx.showToast({
              title: '视频文件不能超过50MB',
              icon: 'none',
            });
            return;
          }

          this.setData({ videoUrl: videoFile.tempFilePath });
        }
      },
      fail: error => {
        wx.showToast({
          title: '选择视频失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 删除视频
   */
  deleteVideo() {
    this.setData({ videoUrl: '' });
  },

  /**
   * 选择问题标签
   */
  selectTag(e) {
    const tag = e.currentTarget.dataset.tag;
    this.setData({ selectedTag: tag });
  },

  /**
   * 切换匿名发布
   */
  toggleAnonymous(e) {
    this.setData({ isAnonymous: e.detail.value });
  },

  /**
   * 验证表单数据
   */
  validateForm() {
    const { title, content, contentType, selectedTag } = this.data;

    if (!title.trim()) {
      wx.showToast({
        title: '请输入标题',
        icon: 'none',
      });
      return false;
    }

    if (!content.trim()) {
      wx.showToast({
        title: '请输入内容',
        icon: 'none',
      });
      return false;
    }

    if (contentType === 'question' && !selectedTag) {
      wx.showToast({
        title: '请选择问题标签',
        icon: 'none',
      });
      return false;
    }

    return true;
  },

  /**
   * 处理发布
   */
  handlePublish() {
    if (this.data.isPublishing) {
      return;
    }

    // 验证表单
    if (!this.validateForm()) {
      return;
    }

    this.setData({ isPublishing: true });

    // 调用后端API发布
    this.publishToApi();
  },

  /**
   * 调用后端API发布内容
   */
  async publishToApi() {
    wx.showLoading({
      title: '发布中...',
      mask: true,
    });

    try {
      const {
        title,
        content,
        contentType,
        images,
        videoUrl,
        selectedTag,
        isAnonymous,
        userInfo,
        isEditMode,
        editingPostId,
      } = this.data;

      // 处理图片上传（如果有）
      let uploadedImages = [];
      if (images.length > 0) {
        for (const imagePath of images) {
          try {
            if (this.isRemoteUrl(imagePath)) {
              uploadedImages.push(imagePath);
              continue;
            }

            let localPath = imagePath;
            if (this.isDevtoolsTmpUrl(imagePath)) {
              localPath = await this.downloadToTempFile(imagePath);
            }

            const result = await api.uploadFile(localPath);
            uploadedImages.push(result);
          } catch (e) {
            console.error('图片上传失败:', e);
            wx.hideLoading();
            wx.showModal({
              title: '上传失败',
              content: '图片上传失败，请检查网络后重试',
              showCancel: false,
            });
            this.setData({ isPublishing: false });
            return;
          }
        }
      }

      // 处理视频上传（如果有）
      let uploadedVideo = '';
      if (contentType === 'video' && videoUrl) {
        try {
          if (this.isRemoteUrl(videoUrl)) {
            uploadedVideo = videoUrl;
          } else {
            uploadedVideo = await api.uploadVideo(videoUrl);
          }
        } catch (e) {
          console.error('视频上传失败:', e);
          wx.hideLoading();
          wx.showModal({
            title: '上传失败',
            content: '视频上传失败，请检查网络后重试',
            showCancel: false,
          });
          this.setData({ isPublishing: false });
          return;
        }
      }

      // 构建发布数据
      const postData = {
        title: title.trim(),
        content: content.trim(),
        type: contentType,
        images: JSON.stringify(uploadedImages),
        videos: uploadedVideo ? JSON.stringify([uploadedVideo]) : '',
      };

      // 调用API创建/更新帖子
      const result = isEditMode
        ? await apiInteraction.updatePost(editingPostId, postData)
        : await apiInteraction.createPost(postData);

      wx.hideLoading();

      const resultId = (result && result.id) || editingPostId;
      if (resultId) {
        // 根据内容类型更新积分
        if (!isEditMode) {
          let points = 5;
          if (contentType === 'video') {
            points = 10;
          } else if (contentType === 'question') {
            points = 3;
          }
          this.updatePoints(points);
        }

        // 记录发布历史
        this.recordPublishHistory({
          id: resultId,
          title: postData.title,
          type: postData.type,
          time: this.formatTime(new Date()),
          timestamp: new Date().getTime(),
        });

        // 显示成功提示
        this.setData({
          showSuccess: true,
          isPublishing: false,
        });
      } else {
        throw new Error('发布失败');
      }
    } catch (error) {
      console.error('发布失败:', error);
      wx.hideLoading();

      this.setData({ isPublishing: false });
      wx.showToast({
        title: '发布失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 更新积分
   */
  updatePoints(points) {
    try {
      let currentPoints = wx.getStorageSync('userPoints') || 0;
      currentPoints += points;
      wx.setStorageSync('userPoints', currentPoints);

      // 显示积分增加提示
      wx.showToast({
        title: `发布成功！获得${points}积分`,
        icon: 'success',
        duration: 2000,
      });
    } catch (error) {
      console.error('更新积分失败:', error);
    }
  },

  /**
   * 记录发布历史
   */
  recordPublishHistory(content) {
    try {
      let publishHistory = wx.getStorageSync('publishHistory') || [];

      const historyItem = {
        id: content.id,
        title: content.title,
        type: content.type,
        time: content.time,
        timestamp: content.timestamp,
      };

      publishHistory.unshift(historyItem);

      // 只保留最近50条记录
      if (publishHistory.length > 50) {
        publishHistory = publishHistory.slice(0, 50);
      }

      wx.setStorageSync('publishHistory', publishHistory);
    } catch (error) {
      console.error('记录发布历史失败:', error);
    }
  },

  /**
   * 格式化时间
   */
  formatTime(date) {
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) {
      // 1分钟内
      return '刚刚';
    } else if (diff < 3600000) {
      // 1小时内
      return Math.floor(diff / 60000) + '分钟前';
    } else if (diff < 86400000) {
      // 1天内
      return Math.floor(diff / 3600000) + '小时前';
    } else if (diff < 2592000000) {
      // 30天内
      return Math.floor(diff / 86400000) + '天前';
    } else {
      return (
        date.getFullYear() +
        '-' +
        (date.getMonth() + 1).toString().padStart(2, '0') +
        '-' +
        date.getDate().toString().padStart(2, '0')
      );
    }
  },

  /**
   * 查看发布的内容
   */
  viewContent() {
    // 关闭成功提示
    this.setData({ showSuccess: false });

    // 返回互动页面并刷新
    const pages = getCurrentPages();
    if (pages.length >= 2) {
      const prevPage = pages[pages.length - 2];
      if (prevPage.route === 'pages/interaction/interaction') {
        prevPage.onShow();
      }
    }

    wx.navigateBack();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '校园智慧导览 - 发布精彩内容',
      path: '/pages/interaction/interaction',
    };
  },
});
