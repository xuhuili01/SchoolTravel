// pages/culture/detail/detail.js
const culture = require('../../../data/culture');
const cultureApi = require('../../../../../pages/culture/culture_api.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    detail: null,
    type: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  async onLoad(options) {
    console.log('detail页面onLoad参数:', options);
    const { id, type } = options;
    this.setData({
      type,
    });

    // 确保id是数字类型
    const numericId = parseInt(id);
    console.log('转换后的ID:', numericId, '原始ID:', id, '类型:', typeof id);

    // 先尝试从API加载数据
    let detail = await this.loadDetailFromApi(numericId, type);
    console.log('API返回数据:', detail);

    // 如果API加载失败，使用静态数据
    if (!detail) {
      console.log('API加载失败，使用静态数据');
      detail = this.loadDetailFromStatic(numericId, type);
      console.log('静态数据:', detail);
    } else {
      console.log('API加载成功，原始features:', detail.rawFeatures);
    }

    if (!detail) {
      console.error('未找到对应数据:', { id, type });
      wx.showToast({
        title: '数据加载失败',
        icon: 'error',
        duration: 2000,
      });
      setTimeout(() => {
        wx.navigateBack();
      }, 2000);
    } else {
      console.log('数据加载成功，设置detail数据');
      this.setData({
        detail,
      });
    }
  },

  /**
   * 从API加载详情数据
   */
  async loadDetailFromApi(id, type) {
    try {
      let detail = null;

      if (type === 'garden') {
        const data = await cultureApi.getCultureSpotDetail(id);
        if (data) {
          detail = this.formatSpotData(data);
          wx.setNavigationBarTitle({ title: detail.name });
        }
      } else if (type === 'history') {
        const data = await cultureApi.getSchoolHistoryDetail(id);
        if (data) {
          detail = this.formatHistoryData(data);
          wx.setNavigationBarTitle({ title: detail.title });
        }
      } else if (type === 'feature') {
        const data = await cultureApi.getCulturalFeatureDetail(id);
        if (data) {
          detail = this.formatFeatureData(data);
          wx.setNavigationBarTitle({ title: detail.title });
        }
      }

      return detail;
    } catch (error) {
      console.error('API加载详情失败:', error);
      return null;
    }
  },

  /**
   * 从静态数据加载详情
   */
  loadDetailFromStatic(id, type) {
    let detail = null;

    if (type === 'garden') {
      console.log('查找生态文化园静态数据，总数:', culture.ecological_garden.length);
      detail = culture.ecological_garden.find(item => item.id === id);
      if (detail) {
        wx.setNavigationBarTitle({ title: detail.name });
      }
    } else if (type === 'history') {
      console.log('查找校史知识库静态数据，总数:', culture.school_history.length);
      detail = culture.school_history.find(item => item.id === id);
      if (detail) {
        wx.setNavigationBarTitle({ title: detail.title });
      }
    } else if (type === 'feature') {
      console.log('查找文化特色静态数据，总数:', culture.cultural_features.length);
      detail = culture.cultural_features.find(item => item.id === id);
      if (detail) {
        wx.setNavigationBarTitle({ title: detail.title });
      }
    }

    return detail;
  },

  /**
   * 转换景点数据格式（后端->前端）
   */
  formatSpotData(item) {
    // 解析features字段，支持JSON数组或逗号分隔的字符串
    let features = [];
    if (item.features) {
      try {
        const parsed = JSON.parse(item.features);
        features = Array.isArray(parsed) ? parsed : [parsed];
      } catch (e) {
        // 如果不是JSON格式，按逗号分割
        features = item.features.split(',').map(f => f.trim()).filter(f => f);
      }
    }
    
    return {
      id: item.id,
      name: item.name,
      img: item.image,
      desc: item.description,
      location: item.location,
      cultural_value: item.culturalValue,
      tags: item.tags ? item.tags.split(',') : [],
      best_time: item.bestTime,
      features: features,
      rawFeatures: item.features, // 保存原始数据用于调试
    };
  },

  /**
   * 转换校史数据格式（后端->前端）
   */
  formatHistoryData(item) {
    return {
      id: item.id,
      title: item.title,
      content: item.content,
      year: item.year,
      period: item.period,
      images: item.images ? JSON.parse(item.images) : [],
      significance: item.significance,
    };
  },

  formatFeatureData(item) {
    return {
      id: item.id,
      title: item.title,
      content: item.content,
      icon: item.icon,
      description: item.description,
      significance: item.significance,
    };
  },

  /**
   * 预览图片
   */
  previewImage(e) {
    const current = e.currentTarget.dataset.src;
    const urls = e.currentTarget.dataset.urls || [current];
    wx.previewImage({
      current,
      urls,
    });
  },

  /**
   * 分享功能
   */
  onShareAppMessage() {
    const { detail, type } = this.data;
    let title = '';

    if (type === 'garden') {
      title = `${detail.name} - 湖北经济学院生态文化园`;
    } else if (type === 'history') {
      title = `${detail.title} - 湖北经济学院校史知识库`;
    } else if (type === 'feature') {
      title = `${detail.title} - 湖北经济学院文化特色`;
    }

    return {
      title: title,
      path: `/pages/culture/detail/detail?id=${detail.id}&type=${type}`,
    };
  },
});
