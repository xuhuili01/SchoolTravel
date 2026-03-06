// pages/booking/lostfound/lostfound.js
const lostFoundApi = require('./lostfound_api.js');
const api = require('../../../../utils/api.js');
const auth = require('../../../../utils/auth.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 搜索和筛选
    searchKeyword: '',
    currentTab: 'all',

    // 所有物品信息
    allItems: [],
    filteredItems: [],

    // 发布模态框
    showPublishModal: false,
    publishType: 'lost',
    publishData: {
      title: '',
      description: '',
      location: '',
      date: '',
      contactName: '',
      contactPhone: '',
      image: '',
    },
    canPublish: false,

    // 编辑状态
    editingItemId: null,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 加载失物招领数据
    this.loadLostFoundData();

    // 加载用户信息
    this.loadUserInfo();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 重新加载数据
    this.loadLostFoundData();
    this.loadUserInfo();
  },

  /**
   * 加载失物招领数据
   */
  async loadLostFoundData() {
    try {
      // 检查登录状态，如果已登录则尝试从API获取
      if (auth.checkLogin()) {
        try {
          const { currentTab, searchKeyword } = this.data;
          const type = currentTab === 'lost' ? '失物' : currentTab === 'found' ? '招领' : null;

          // 如果当前是我的，使用getMyLostFoundList
          if (currentTab === 'mine') {
            const items = await lostFoundApi.getMyLostFoundList();
            const formattedItems = this.formatApiItems(items);
            this.setData({ allItems: formattedItems });
            wx.setStorageSync('lostFoundItems', formattedItems);
            this.applyFilters();
            return;
          }

          // 否则使用getLostFoundList
          const items = await lostFoundApi.getLostFoundList(type, null, searchKeyword || null);
          const formattedItems = this.formatApiItems(items);
          this.setData({ allItems: formattedItems });
          wx.setStorageSync('lostFoundItems', formattedItems);
          this.applyFilters();
          return;
        } catch (apiError) {
          console.error('API加载失败，使用本地存储:', apiError);
        }
      }

      // 从本地存储加载数据（备用方案）
      let items = wx.getStorageSync('lostFoundItems') || [];

      // 如果没有数据，保持空列表（不再注入示例数据，避免与真实业务混淆）

      this.setData({
        allItems: items,
      });

      // 应用筛选
      this.applyFilters();
    } catch (error) {
      console.error('加载失物招领数据失败:', error);
      // 使用本地存储作为最后备用
      const items = wx.getStorageSync('lostFoundItems') || [];
      this.setData({ allItems: items });
      this.applyFilters();
    }
  },

  /**
   * 格式化API返回的数据
   */
  formatApiItems(items) {
    if (!Array.isArray(items)) return [];
    return items.map(item => ({
      id: item.id || item.itemId,
      type: item.type === '招领' ? 'found' : 'lost',
      title: item.title || item.itemTitle,
      description: item.description || item.content,
      location: item.location || item.lostLocation,
      // 后端当前无“遗失/发现时间”字段，这里仅用于前端展示（可在 description 中自行包含时间）
      lostFoundTime: '',
      ...this.parseContact(item.contact),
      status: this.mapApiStatusToLocal(item.status),
      createTime: item.createTime || item.createdAt,
      userId: item.userId || item.creatorId,
      image: this.firstImageFromImages(item.images) || item.image || item.imageUrl || '',
    }));
  },

  parseContact(contact) {
    const raw = (contact || '').toString().trim();
    if (!raw) return { contactName: '', contactPhone: '' };
    const phoneMatch = raw.match(/1[3-9]\d{9}/);
    const phone = phoneMatch ? phoneMatch[0] : '';
    const name = phone
      ? raw
          .replace(phone, '')
          .replace(/[^\S\r\n]+/g, ' ')
          .trim()
      : raw;
    return { contactName: name, contactPhone: phone };
  },

  firstImageFromImages(images) {
    if (!images) return '';
    try {
      const arr = typeof images === 'string' ? JSON.parse(images) : images;
      if (Array.isArray(arr) && arr.length > 0) return arr[0];
      return '';
    } catch (e) {
      return '';
    }
  },

  /**
   * 映射API状态到本地状态
   */
  mapApiStatusToLocal(apiStatus) {
    const statusMap = {
      丢失中: 'lost',
      已找到: 'found',
      已认领: 'claimed',
    };
    return statusMap[apiStatus] || apiStatus || 'lost';
  },

  mapLocalTypeToApi(localType) {
    return localType === 'found' ? '招领' : '失物';
  },

  mapLocalStatusToApi(localStatus) {
    const statusMap = {
      lost: '丢失中',
      found: '已找到',
      claimed: '已认领',
    };
    return statusMap[localStatus] || '丢失中';
  },

  /**
   * 获取示例数据
   */
  getSampleData() {
    return [
      {
        id: 1,
        type: 'lost',
        title: '黑色钱包',
        description: '黑色皮质钱包，内有身份证、银行卡和少量现金',
        location: '图书馆三楼阅览室',
        lostFoundTime: '2024-01-15 14:30',
        contactName: '张同学',
        contactPhone: '138****1234',
        status: 'lost',
        createTime: '2024-01-15 16:20',
        userId: 'user001',
        image: '/images/money.png',
      },
      {
        id: 2,
        type: 'found',
        title: '学生证',
        description: '计算机学院2023级学生证，姓名：李某某',
        location: '教学楼A座一楼大厅',
        lostFoundTime: '2024-01-15 10:15',
        contactName: '王老师',
        contactPhone: '139****5678',
        status: 'found',
        createTime: '2024-01-15 11:30',
        userId: 'user002',
        image: '/images/users.png',
      },
      {
        id: 3,
        type: 'lost',
        title: '苹果耳机',
        description: 'AirPods Pro，白色充电盒，有轻微划痕',
        location: '运动场看台',
        lostFoundTime: '2024-01-14 19:45',
        contactName: '赵同学',
        contactPhone: '137****9012',
        status: 'lost',
        createTime: '2024-01-14 21:10',
        userId: 'user003',
      },
    ];
  },

  /**
   * 加载用户信息
   */
  loadUserInfo() {
    const userName = wx.getStorageSync('userName') || '';
    const userPhone = wx.getStorageSync('userPhone') || '';

    // 设置默认发布信息中的联系人信息
    this.setData({
      'publishData.contactName': userName,
      'publishData.contactPhone': userPhone,
    });
  },

  /**
   * 搜索输入
   */
  onSearchInput(e) {
    this.setData({
      searchKeyword: e.detail.value,
    });
  },

  /**
   * 执行搜索
   */
  onSearch() {
    this.applyFilters();
  },

  /**
   * 切换标签页
   */
  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({
      currentTab: tab,
    });
    this.applyFilters();
  },

  /**
   * 应用筛选条件
   */
  applyFilters() {
    const { allItems, currentTab, searchKeyword } = this.data;

    let filtered = [...allItems];

    // 按类型筛选
    if (currentTab === 'lost') {
      filtered = filtered.filter(item => item.type === 'lost');
    } else if (currentTab === 'found') {
      filtered = filtered.filter(item => item.type === 'found');
    } else if (currentTab === 'mine') {
      // 获取当前用户ID
      const currentUserId = auth.getUserId() || 'current_user';
      filtered = filtered.filter(item => item.userId === currentUserId);
    }

    // 按关键词搜索
    if (searchKeyword.trim()) {
      const keyword = searchKeyword.toLowerCase();
      filtered = filtered.filter(
        item =>
          item.title.toLowerCase().includes(keyword) ||
          item.description.toLowerCase().includes(keyword),
      );
    }

    // 标记是否为用户自己的物品
    const currentUserId = auth.getUserId();
    filtered = filtered.map(item => ({
      ...item,
      isMine: !!currentUserId && item.userId === currentUserId,
    }));

    this.setData({
      filteredItems: filtered,
    });
  },

  /**
   * 显示发布模态框
   */
  showPublishModal() {
    this.setData({
      showPublishModal: true,
      publishType: 'lost',
      publishData: {
        title: '',
        description: '',
        location: '',
        date: '',
        contactName: this.data.publishData.contactName,
        contactPhone: this.data.publishData.contactPhone,
        image: '',
      },
      editingItemId: null,
    });
    this.checkPublishValidity();
  },

  /**
   * 隐藏发布模态框
   */
  hidePublishModal() {
    this.setData({
      showPublishModal: false,
    });
  },

  /**
   * 阻止事件冒泡
   */
  stopPropagation() {
    // 阻止事件冒泡
  },

  /**
   * 设置发布类型
   */
  setPublishType(e) {
    const type = e.currentTarget.dataset.type;
    this.setData({
      publishType: type,
    });
  },

  /**
   * 标题输入
   */
  onTitleInput(e) {
    this.setData({
      'publishData.title': e.detail.value,
    });
    this.checkPublishValidity();
  },

  /**
   * 描述输入
   */
  onDescInput(e) {
    this.setData({
      'publishData.description': e.detail.value,
    });
    this.checkPublishValidity();
  },

  /**
   * 地点输入
   */
  onLocationInput(e) {
    this.setData({
      'publishData.location': e.detail.value,
    });
    this.checkPublishValidity();
  },

  /**
   * 日期选择
   */
  onDateChange(e) {
    this.setData({
      'publishData.date': e.detail.value,
    });
    this.checkPublishValidity();
  },

  /**
   * 联系人姓名输入
   */
  onContactNameInput(e) {
    this.setData({
      'publishData.contactName': e.detail.value,
    });
    this.checkPublishValidity();
  },

  /**
   * 联系电话输入
   */
  onContactPhoneInput(e) {
    this.setData({
      'publishData.contactPhone': e.detail.value,
    });
    this.checkPublishValidity();
  },

  /**
   * 检查发布表单有效性
   */
  checkPublishValidity() {
    const { title, description, location, date, contactName, contactPhone } = this.data.publishData;

    const isValid =
      title.trim() !== '' &&
      description.trim() !== '' &&
      location.trim() !== '' &&
      date.trim() !== '' &&
      contactName.trim() !== '' &&
      contactPhone.trim() !== '' &&
      /^1[3-9]\d{9}$/.test(contactPhone);

    this.setData({
      canPublish: isValid,
    });
  },

  /**
   * 选择图片
   */
  chooseImage() {
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: res => {
        // 这里简化处理，实际应用中需要上传到服务器
        const tempFilePath = res.tempFilePaths[0];
        this.setData({
          'publishData.image': tempFilePath,
        });
      },
    });
  },

  /**
   * 预览上传的图片
   */
  previewUploadImage() {
    const { image } = this.data.publishData;
    if (image) {
      wx.previewImage({
        urls: [image],
      });
    }
  },

  /**
   * 预览物品图片
   */
  previewImage(e) {
    const src = e.currentTarget.dataset.src;
    wx.previewImage({
      urls: [src],
    });
  },

  /**
   * 提交发布信息
   */
  async submitPublish() {
    if (!this.data.canPublish) {
      wx.showToast({
        title: '请完善信息',
        icon: 'none',
      });
      return;
    }

    wx.showLoading({
      title: '发布中...',
      mask: true,
    });

    try {
      const { publishData, publishType, editingItemId } = this.data;

      if (editingItemId) {
        // 编辑现有物品
        await this.updateItem(editingItemId, publishData);
      } else {
        // 创建新物品
        await this.createNewItem(publishType, publishData);
      }

      wx.hideLoading();
      this.hidePublishModal();
    } catch (error) {
      wx.hideLoading();
      console.error('提交失败:', error);
    }
  },

  /**
   * 创建新物品
   */
  async createNewItem(type, data) {
    try {
      // 检查登录状态
      if (!auth.checkLogin()) {
        wx.showModal({
          title: '需要登录',
          content: '发布失物招领信息需要登录，请先完成登录',
          showCancel: false,
          confirmText: '知道了',
        });
        return;
      }

      // 先上传图片（如果有且是本地临时路径）
      let imageUrl = '';
      if (data.image) {
        try {
          imageUrl = await api.uploadFile(data.image);
        } catch (e) {
          console.error('图片上传失败，将继续发布但不带图片:', e);
        }
      }

      // 准备API数据（对齐后端 lost_found 表结构）
      const apiData = {
        type: this.mapLocalTypeToApi(type),
        title: data.title,
        description: data.date ? `时间：${data.date}\n${data.description}` : data.description,
        location: data.location,
        contact: `${data.contactName} ${data.contactPhone}`.trim(),
        images: imageUrl ? JSON.stringify([imageUrl]) : JSON.stringify([]),
        status: type === 'found' ? '已找到' : '丢失中',
      };

      // 尝试通过API创建
      try {
        const result = await lostFoundApi.createLostFound(apiData);

        // 格式化返回的数据
        const newItem = {
          id: result.id || result.itemId || Date.now(),
          type: type,
          title: result.title || data.title,
          description: result.description || data.description,
          location: result.location || data.location,
          lostFoundTime: data.date || '',
          ...this.parseContact(result.contact || `${data.contactName} ${data.contactPhone}`.trim()),
          status: this.mapApiStatusToLocal(result.status),
          createTime: result.createTime || new Date().toLocaleString(),
          userId: result.userId || auth.getUserId(),
          image: this.firstImageFromImages(result.images) || imageUrl || '',
        };

        // 更新数据
        const updatedItems = [newItem, ...this.data.allItems];
        this.setData({
          allItems: updatedItems,
        });

        // 保存到本地存储
        wx.setStorageSync('lostFoundItems', updatedItems);

        // 应用筛选
        this.applyFilters();

        wx.showToast({
          title: '发布成功',
          icon: 'success',
        });
      } catch (apiError) {
        console.error('API创建失败，使用本地存储:', apiError);

        // 如果API失败，使用本地存储作为备用
        const newItem = {
          id: Date.now(),
          type: type,
          title: data.title,
          description: data.description,
          location: data.location,
          lostFoundTime: data.date || '',
          contactName: data.contactName,
          contactPhone: data.contactPhone,
          status: type === 'lost' ? 'lost' : 'found',
          createTime: new Date().toLocaleString(),
          userId: auth.getUserId(),
          image: data.image,
        };

        const updatedItems = [newItem, ...this.data.allItems];
        this.setData({
          allItems: updatedItems,
        });

        wx.setStorageSync('lostFoundItems', updatedItems);
        this.applyFilters();

        wx.showToast({
          title: '已保存（离线模式）',
          icon: 'success',
        });
      }
    } catch (error) {
      console.error('创建物品失败:', error);
      wx.showToast({
        title: '发布失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 更新物品信息
   */
  async updateItem(itemId, data) {
    try {
      // 检查登录状态
      if (auth.checkLogin()) {
        try {
          // 先上传图片（如果有）
          let imageUrl = '';
          if (data.image) {
            try {
              imageUrl = await api.uploadFile(data.image);
            } catch (e) {
              console.error('图片上传失败，将继续更新但不改图片:', e);
            }
          }

          // 准备API数据（对齐后端字段）
          const apiData = {
            title: data.title,
            description: data.date ? `时间：${data.date}\n${data.description}` : data.description,
            location: data.location,
            contact: `${data.contactName} ${data.contactPhone}`.trim(),
            ...(imageUrl ? { images: JSON.stringify([imageUrl]) } : {}),
          };

          await lostFoundApi.updateLostFound(itemId, apiData);
          console.log('API更新成功');
        } catch (apiError) {
          console.error('API更新失败，使用本地存储:', apiError);
        }
      }

      // 更新本地数据（无论API是否成功）
      const updatedItems = this.data.allItems.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            title: data.title,
            description: data.description,
            location: data.location,
            lostFoundTime: data.date || '',
            contactName: data.contactName,
            contactPhone: data.contactPhone,
            image: data.image,
          };
        }
        return item;
      });

      this.setData({
        allItems: updatedItems,
      });

      wx.setStorageSync('lostFoundItems', updatedItems);
      this.applyFilters();

      wx.showToast({
        title: '修改成功',
        icon: 'success',
      });
    } catch (error) {
      console.error('更新物品失败:', error);
      wx.showToast({
        title: '修改失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 认领物品
   */
  claimItem(e) {
    const itemId = e.currentTarget.dataset.id;
    const item = this.data.allItems.find(x => x.id === itemId);
    if (!item) return;

    wx.showModal({
      title: '确认认领',
      content: `请联系发布者确认领取：\n联系人：${item.contactName || '-'}\n电话：${item.contactPhone || '-'}`,
      success: res => {
        if (res.confirm) {
          wx.showToast({
            title: '已为你展示联系方式',
            icon: 'none',
          });
        }
      },
    });
  },

  /**
   * 编辑物品
   */
  editItem(e) {
    const itemId = e.currentTarget.dataset.id;
    const item = this.data.allItems.find(item => item.id === itemId);

    if (item) {
      this.setData({
        showPublishModal: true,
        publishType: item.type,
        publishData: {
          title: item.title,
          description: item.description,
          location: item.location,
          date: item.lostFoundTime.split(' ')[0],
          contactName: item.contactName,
          contactPhone: item.contactPhone,
          image: item.image,
        },
        editingItemId: itemId,
      });
      this.checkPublishValidity();
    }
  },

  /**
   * 删除物品
   */
  deleteItem(e) {
    const itemId = e.currentTarget.dataset.id;

    wx.showModal({
      title: '确认删除',
      content: '确定要删除此信息吗？删除后无法恢复。',
      success: async res => {
        if (res.confirm) {
          try {
            // 检查登录状态，如果已登录则尝试通过API删除
            if (auth.checkLogin()) {
              try {
                await lostFoundApi.deleteLostFound(itemId);
                console.log('API删除成功');
              } catch (apiError) {
                console.error('API删除失败，使用本地存储:', apiError);
              }
            }

            // 更新本地数据（无论API是否成功）
            const updatedItems = this.data.allItems.filter(item => item.id !== itemId);

            this.setData({
              allItems: updatedItems,
            });

            wx.setStorageSync('lostFoundItems', updatedItems);
            this.applyFilters();

            wx.showToast({
              title: '删除成功',
              icon: 'success',
            });
          } catch (error) {
            console.error('删除物品失败:', error);
            wx.showToast({
              title: '删除失败，请重试',
              icon: 'none',
            });
          }
        }
      },
    });
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 刷新数据
    this.loadLostFoundData();

    // 停止下拉刷新
    wx.stopPullDownRefresh();
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '校园失物招领',
      path: '/pages/booking/lostfound/lostfound',
      imageUrl: '/images/xiaohui.png',
    };
  },
});
