// pages/interaction/share/share.js
const apiInteraction = require('../../../../utils/api_interaction.js');
const auth = require('../../../../utils/auth.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    shareInfo: {
      title: '校园智慧导览',
      content: '发现校园美景，体验智慧服务！',
      imageUrl: '/images/zhixie_up.jpg',
      path: '/pages/home/home',
    },
    showPosterModal: false,
    posterImagePath: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('分享页面加载，参数：', options);

    // 从全局数据中获取分享信息
    const app = getApp();
    if (app.globalShareData) {
      console.log('从全局数据获取分享信息：', app.globalShareData);

      this.setData({
        shareInfo: {
          ...this.data.shareInfo,
          ...app.globalShareData,
        },
      });

      console.log('更新后的分享信息：', this.data.shareInfo);

      // 清理全局数据
      delete app.globalShareData;
    } else {
      console.log('未找到全局分享数据，使用默认数据');
    }
  },

  /**
   * 分享到微信好友
   */
  shareToFriend() {
    wx.shareAppMessage({
      title: this.data.shareInfo.title,
      desc: this.data.shareInfo.content,
      path: this.data.shareInfo.path,
      imageUrl: this.data.shareInfo.imageUrl,
      success: () => {
        this.handleShareSuccess();
      },
      fail: err => {
        console.error('分享失败:', err);
        wx.showToast({
          title: '分享失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 分享到朋友圈
   */
  shareToTimeline() {
    wx.shareTimeline({
      title: this.data.shareInfo.title,
      query: '',
      imageUrl: this.data.shareInfo.imageUrl,
      success: () => {
        this.handleShareSuccess();
      },
      fail: err => {
        console.error('分享到朋友圈失败:', err);
        wx.showToast({
          title: '分享失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 分享到QQ好友
   */
  shareToQQ() {
    // 检查是否安装了QQ
    wx.getSystemInfo({
      success: res => {
        const hasQQ =
          res.appPlatform === 'ios' || (res.appPlatform === 'android' && res.qqInstalled);

        if (hasQQ) {
          wx.shareAppMessage({
            title: this.data.shareInfo.title,
            desc: this.data.shareInfo.content,
            path: this.data.shareInfo.path,
            imageUrl: this.data.shareInfo.imageUrl,
            success: () => {
              this.handleShareSuccess();
            },
            fail: err => {
              console.error('分享到QQ失败:', err);
              this.copyLink();
            },
          });
        } else {
          wx.showToast({
            title: '未安装QQ，已复制链接',
            icon: 'none',
          });
          this.copyLink();
        }
      },
    });
  },

  /**
   * 复制链接
   */
  copyLink() {
    // 生成小程序页面路径
    const pagePath = this.data.shareInfo.path;

    wx.setClipboardData({
      data: pagePath,
      success: () => {
        wx.showToast({
          title: '链接已复制',
          icon: 'success',
        });
      },
      fail: err => {
        console.error('复制链接失败:', err);
        wx.showToast({
          title: '复制失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 生成海报
   */
  async generatePoster() {
    wx.showLoading({
      title: '海报生成中...',
      mask: true,
    });

    try {
      const query = wx.createSelectorQuery();
      query
        .select('#posterCanvas')
        .fields({ node: true, size: true })
        .exec(async res => {
          if (!res || !res[0]) {
            wx.hideLoading();
            wx.showToast({
              title: '海报生成失败',
              icon: 'none',
            });
            return;
          }

          const canvas = res[0].node;
          const ctx = canvas.getContext('2d');

          // 设置canvas尺寸
          const dpr = wx.getSystemInfoSync().pixelRatio;
          const canvasWidth = 300;
          const canvasHeight = 450;
          canvas.width = canvasWidth * dpr;
          canvas.height = canvasHeight * dpr;
          ctx.scale(dpr, dpr);

          // 绘制背景
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, canvasWidth, canvasHeight);

          // 绘制顶部渐变背景
          const gradient = ctx.createLinearGradient(0, 0, 0, 120);
          gradient.addColorStop(0, '#4facfe');
          gradient.addColorStop(1, '#00f2fe');
          ctx.fillStyle = gradient;
          ctx.fillRect(0, 0, canvasWidth, 120);

          // 绘制标题
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 20px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('校园智慧导览', canvasWidth / 2, 40);

          // 绘制副标题
          ctx.font = '14px sans-serif';
          ctx.fillText(this.data.shareInfo.title, canvasWidth / 2, 70);

          // 加载并绘制图片
          if (this.data.shareInfo.imageUrl) {
            try {
              const imageInfo = await this.loadImage(canvas, this.data.shareInfo.imageUrl);
              if (imageInfo) {
                const imgWidth = 260;
                const imgHeight = 180;
                const imgX = (canvasWidth - imgWidth) / 2;
                const imgY = 130;

                // 绘制圆角矩形图片
                this.drawRoundedImage(ctx, imageInfo, imgX, imgY, imgWidth, imgHeight, 10);
              }
            } catch (e) {
              console.log('图片加载失败，使用占位图');
              ctx.fillStyle = '#f0f0f0';
              this.drawRoundedRect(ctx, 20, 130, 260, 180, 10);
            }
          }

          // 绘制内容文字
          ctx.fillStyle = '#333333';
          ctx.font = '14px sans-serif';
          ctx.textAlign = 'left';
          const content = this.data.shareInfo.content;
          this.wrapText(ctx, content, 20, 330, 260, 20);

          // 绘制底部信息
          ctx.fillStyle = '#999999';
          ctx.font = '12px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('扫码体验校园智慧导览', canvasWidth / 2, 400);

          // 绘制小程序码占位
          ctx.fillStyle = '#f5f5f5';
          ctx.fillRect(canvasWidth / 2 - 25, 405, 50, 50);
          ctx.strokeStyle = '#dddddd';
          ctx.strokeRect(canvasWidth / 2 - 25, 405, 50, 50);

          // 生成图片
          wx.canvasToTempFilePath({
            canvas: canvas,
            success: res => {
              wx.hideLoading();
              this.setData({
                showPosterModal: true,
                posterImagePath: res.tempFilePath,
              });
            },
            fail: err => {
              console.error('生成海报图片失败:', err);
              wx.hideLoading();
              wx.showToast({
                title: '海报生成失败',
                icon: 'none',
              });
            },
          });
        });
    } catch (error) {
      console.error('生成海报失败:', error);
      wx.hideLoading();
      wx.showToast({
        title: '海报生成失败',
        icon: 'none',
      });
    }
  },

  /**
   * 加载图片
   */
  loadImage(canvas, src) {
    return new Promise((resolve, reject) => {
      const img = canvas.createImage();
      img.onload = () => resolve(img);
      img.onerror = e => reject(e);
      img.src = src;
    });
  },

  /**
   * 绘制圆角矩形
   */
  drawRoundedRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
    ctx.fill();
  },

  /**
   * 绘制圆角图片
   */
  drawRoundedImage(ctx, img, x, y, width, height, radius) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();
    ctx.clip();
    ctx.drawImage(img, x, y, width, height);
    ctx.restore();
  },

  /**
   * 文字换行
   */
  wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const chars = text.split('');
    let line = '';
    let lineCount = 0;
    const maxLines = 3;

    for (let i = 0; i < chars.length; i++) {
      const testLine = line + chars[i];
      const metrics = ctx.measureText(testLine);

      if (metrics.width > maxWidth && lineCount < maxLines - 1) {
        ctx.fillText(line, x, y + lineCount * lineHeight);
        line = chars[i];
        lineCount++;
      } else {
        line = testLine;
      }
    }

    if (lineCount < maxLines) {
      if (line.length > 50) {
        line = line.substring(0, 47) + '...';
      }
      ctx.fillText(line, x, y + lineCount * lineHeight);
    }
  },

  /**
   * 关闭海报弹窗
   */
  closePosterModal() {
    this.setData({ showPosterModal: false });
  },

  /**
   * 保存海报到相册
   */
  savePosterToAlbum() {
    if (!this.data.posterImagePath) {
      wx.showToast({
        title: '请先生成海报',
        icon: 'none',
      });
      return;
    }

    wx.saveImageToPhotosAlbum({
      filePath: this.data.posterImagePath,
      success: () => {
        wx.showToast({
          title: '已保存到相册',
          icon: 'success',
        });
        this.closePosterModal();
      },
      fail: err => {
        console.error('保存失败:', err);
        if (err.errMsg.indexOf('auth deny') !== -1) {
          wx.showModal({
            title: '提示',
            content: '需要您授权保存图片到相册',
            confirmText: '去授权',
            success: res => {
              if (res.confirm) {
                wx.openSetting();
              }
            },
          });
        } else {
          wx.showToast({
            title: '保存失败',
            icon: 'none',
          });
        }
      },
    });
  },

  /**
   * 保存图片
   */
  saveImage() {
    if (
      !this.data.shareInfo.imageUrl ||
      this.data.shareInfo.imageUrl === '/images/zhixie_kaifazhe.jpg'
    ) {
      wx.showToast({
        title: '暂无图片可保存',
        icon: 'none',
      });
      return;
    }

    wx.showLoading({
      title: '保存中...',
      mask: true,
    });

    // 下载图片
    wx.downloadFile({
      url: this.data.shareInfo.imageUrl,
      success: res => {
        if (res.statusCode === 200) {
          // 保存图片到相册
          wx.saveImageToPhotosAlbum({
            filePath: res.tempFilePath,
            success: () => {
              wx.hideLoading();
              wx.showToast({
                title: '图片已保存',
                icon: 'success',
              });
            },
            fail: err => {
              wx.hideLoading();
              console.error('保存图片失败:', err);
              wx.showToast({
                title: '保存失败，请重试',
                icon: 'none',
              });
            },
          });
        } else {
          wx.hideLoading();
          wx.showToast({
            title: '下载失败',
            icon: 'none',
          });
        }
      },
      fail: err => {
        wx.hideLoading();
        console.error('下载图片失败:', err);
        wx.showToast({
          title: '下载失败，请重试',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 处理分享成功
   */
  handleShareSuccess() {
    // 分享成功后可以给用户加积分（实际项目中需要调用后台接口）
    wx.showToast({
      title: '分享成功！',
      icon: 'success',
    });

    // 可以记录分享日志或添加积分
    this.addPointsForShare();

    // 延迟关闭分享页面
    setTimeout(() => {
      this.closeShare();
    }, 1500);
  },

  /**
   * 分享成功加积分
   */
  addPointsForShare() {
    // 这里应该调用后台接口添加积分
    // 模拟积分增加
    const points = 20; // 根据积分规则
    console.log(`分享成功，获得${points}积分`);

    // 可以通过全局事件通知其他页面更新积分
    const eventChannel = this.getOpenerEventChannel();
    if (eventChannel) {
      eventChannel.emit('shareSuccess', { points });
    }
  },

  /**
   * 关闭分享页面
   */
  closeShare() {
    wx.navigateBack({
      delta: 1,
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: this.data.shareInfo.title,
      desc: this.data.shareInfo.content,
      path: this.data.shareInfo.path,
      imageUrl: this.data.shareInfo.imageUrl,
    };
  },
});
