// pages/login/login.js
const auth = require('../../utils/auth.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    isLoading: false,
    // 用户信息输入
    nickName: '',
    avatarUrl: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 检查是否已登录
    if (auth.checkLogin()) {
      wx.switchTab({
        url: '/pages/profile/profile',
      });
    }
  },

  /**
   * 选择头像
   */
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail;
    this.setData({
      avatarUrl,
    });
  },

  /**
   * 输入昵称
   */
  onInputNickName(e) {
    this.setData({
      nickName: e.detail.value,
    });
  },

  /**
   * 微信登录
   */
  handleWechatLogin() {
    if (this.data.isLoading) return;

    // 验证输入
    if (!this.data.nickName.trim()) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none',
      });
      return;
    }

    if (!this.data.avatarUrl) {
      wx.showToast({
        title: '请选择头像',
        icon: 'none',
      });
      return;
    }

    this.setData({ isLoading: true });

    wx.showLoading({
      title: '登录中...',
      mask: true,
    });

    let loadingActive = true;
    const endLoading = () => {
      if (!loadingActive) return;
      loadingActive = false;
      wx.hideLoading();
      this.setData({ isLoading: false });
    };

    // 获取登录凭证
    wx.login({
      success: loginRes => {
        if (loginRes.code) {
          // 准备用户信息
          const userInfo = {
            nickName: this.data.nickName,
            avatarUrl: this.data.avatarUrl,
          };

          // 调用登录接口
          auth
            .wechatLogin(loginRes.code, userInfo)
            .then(data => {
              wx.showToast({
                title: '登录成功',
                icon: 'success',
                duration: 1500,
              });

              // 延迟跳转到我的页面
              setTimeout(() => {
                wx.switchTab({
                  url: '/pages/profile/profile',
                });
              }, 1500);
            })
            .catch(err => {
              const errorMsg =
                err?.message || err?.errMsg || err?.msg || '登录失败';
              wx.showToast({
                title: errorMsg,
                icon: 'none',
                duration: 2000,
              });
            })
            .finally(() => {
              endLoading();
            });
        } else {
          endLoading();

          wx.showToast({
            title: '获取登录凭证失败',
            icon: 'none',
          });
        }
      },
      fail: err => {
        endLoading();

        wx.showToast({
          title: '微信登录失败',
          icon: 'none',
        });
      },
    });
  },

  /**
   * 游客模式进入
   */
  enterAsVisitor() {
    wx.showModal({
      title: '提示',
      content: '游客模式下部分功能可能无法使用，是否继续？',
      success: res => {
        if (res.confirm) {
          wx.switchTab({
            url: '/pages/home/home',
          });
        }
      },
    });
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '校园智慧导览 - 登录',
      path: '/pages/login/login',
    };
  },
});
