const api = require('../../../../utils/api.js');
const auth = require('../../../../utils/auth.js');

Page({
  data: {
    saving: false,
    avatarUploading: false,
    form: {
      nickname: '',
      avatarUrl: '',
      phone: '',
    },
  },

  onLoad() {
    if (!auth.checkLogin()) {
      wx.showToast({
        title: '请先登录',
        icon: 'none',
      });
      setTimeout(() => {
        wx.navigateTo({
          url: '/pages/login/login',
        });
      }, 500);
      return;
    }

    const userInfo = auth.getUserInfo() || {};
    this.setData({
      form: {
        nickname: userInfo.nickname || userInfo.nickName || '',
        avatarUrl: userInfo.avatarUrl || '',
        phone: userInfo.phone || '',
      },
    });

    this.fetchProfile();
  },

  fetchProfile() {
    api
      .get('/user/profile')
      .then(data => {
        if (!data) return;
        this.setData({
          form: {
            nickname: data.nickname || '',
            avatarUrl: data.avatarUrl || '',
            phone: data.phone || '',
          },
        });
      })
      .catch(() => {});
  },

  onInputNickname(e) {
    this.setData({
      'form.nickname': e.detail.value,
    });
  },

  onInputPhone(e) {
    this.setData({
      'form.phone': e.detail.value,
    });
  },

  async chooseAvatar() {
    if (this.data.avatarUploading) return;

    try {
      const chooseRes = await wx.chooseMedia({
        count: 1,
        mediaType: ['image'],
        sizeType: ['compressed'],
        sourceType: ['album', 'camera'],
      });

      const tempFilePath = chooseRes?.tempFiles?.[0]?.tempFilePath;
      if (!tempFilePath) return;

      this.setData({ avatarUploading: true });
      const url = await api.uploadFile(tempFilePath);
      this.setData({
        'form.avatarUrl': url,
      });
    } catch (e) {
      wx.showToast({
        title: '更换头像失败',
        icon: 'none',
      });
    } finally {
      this.setData({ avatarUploading: false });
    }
  },

  save() {
    if (this.data.saving) return;

    const nickname = (this.data.form.nickname || '').trim();
    if (!nickname) {
      wx.showToast({
        title: '请输入昵称',
        icon: 'none',
      });
      return;
    }

    this.setData({ saving: true });

    api
      .put('/user/profile', {
        nickname: nickname,
        avatarUrl: this.data.form.avatarUrl || '',
        phone: (this.data.form.phone || '').trim(),
      })
      .then(data => {
        const old = auth.getUserInfo() || {};
        const next = {
          ...old,
          userId: old.userId || wx.getStorageSync('userId'),
          nickname: data.nickname,
          nickName: data.nickname,
          avatarUrl: data.avatarUrl,
          phone: data.phone,
        };
        wx.setStorageSync('userInfo', next);

        wx.showToast({
          title: '保存成功',
          icon: 'success',
        });

        setTimeout(() => {
          wx.navigateBack();
        }, 800);
      })
      .catch(err => {
        const msg = err?.message || err?.msg || '保存失败';
        wx.showToast({
          title: msg,
          icon: 'none',
        });
      })
      .finally(() => {
        this.setData({ saving: false });
      });
  },
});
