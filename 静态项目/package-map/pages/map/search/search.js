// pages/map/search/search.js
import media from '@data/media';
const siteApi = require('../site_api.js');

Page({
  data: {
    content: null,
    search_id: 0,
    all_site_data: [],
    site_data: [],
    historyStorage: [],
    historyStorageShow: false,

    campus_name_list: [],
    campus_list: [],
    campus_id: null,
    choose: 0,

    delete: media.delete,
    searchIcon: media.searchIcon,
    history: media.history,

    loading: true,
    loadError: false,
  },

  onLoad(options) {
    this.setData({ search_id: options.id });
    const _this = this;
    wx.getStorage({
      key: 'historyStorage',
      success(res) {
        _this.setData({ historyStorageShow: true, historyStorage: res.data || [] });
      },
    });
    this.loadSiteData();
  },

  /** 从 API 加载地点数据（保证管理端修改能同步到搜索） */
  async loadSiteData() {
    this.setData({ loading: true, loadError: false });
    try {
      const campusData = await siteApi.getAllCampusData();
      if (!campusData || campusData.length === 0) {
        throw new Error('暂无地点数据');
      }
      const all_site_data = campusData.map(campus => ({
        id: campus.id,
        name: campus.name,
        longitude: campus.longitude,
        latitude: campus.latitude,
        range: campus.range || [],
        site_id: campus.siteId || [2, 1],
        isUseMapImg: campus.isUseMapImg || false,
        img: campus.img || '',
        bounds: campus.bounds || {},
        category_list: campus.categoryList || [],
      }));

      const campus_name_list = all_site_data.map(item => item.name);
      const campus_list = all_site_data.map(item => ({ id: item.id, name: item.name }));
      const choose = 0;
      const campus_id = campus_list[choose]?.id;
      const campus = all_site_data.find(item => item.id === campus_id);
      const site_data = campus?.category_list || [];

      this.setData({
        all_site_data,
        campus_name_list,
        campus_list,
        campus_id,
        choose,
        site_data,
        loading: false,
      });
    } catch (err) {
      console.error('地点数据加载失败:', err);
      this.setData({ loading: false, loadError: true });
      wx.showToast({ title: '加载失败，请重试', icon: 'none' });
    }
  },

  onPullDownRefresh() {
    this.loadSiteData().finally(() => wx.stopPullDownRefresh());
  },

  changeCampus(e) {
    const choose = Number(e.detail.value);
    const campus_id = this.data.campus_list[choose]?.id;
    const all_site_data = this.data.all_site_data;
    const campus = all_site_data.find(item => item.id === campus_id);
    const site_data = campus?.category_list || [];
    this.setData({ choose, campus_id, site_data });
  },

  getContent(e) {
    this.setData({ content: e.detail.value });
  },

  saveHistory() {
    const content = this.data.content;
    let historyStorage = this.data.historyStorage || [];
    if (historyStorage.includes(content)) {
      historyStorage = historyStorage.filter(h => h !== content);
    }
    historyStorage.unshift(content);
    if (historyStorage.length > 10) historyStorage = historyStorage.slice(0, 10);
    wx.setStorage({ key: 'historyStorage', data: historyStorage });
    this.setData({ historyStorage, historyStorageShow: true });
  },

  async goSearch() {
    const content = this.data.content;
    const site_data = this.data.site_data;
    let result = [];

    if (content) {
      this.saveHistory();
      wx.showLoading({ title: '搜索中...', mask: true });
      try {
        try {
          const apiResults = await siteApi.searchSites(content);
          if (apiResults && apiResults.length > 0) {
            result = apiResults.map(item => ({
              id: item.id || item.siteId,
              name: item.name || item.siteName,
              aliases: item.aliases || item.alias || '',
              latitude: item.latitude || item.lat,
              longitude: item.longitude || item.lng,
              address: item.address || '',
              category: item.category || item.categoryName || '',
            }));
            wx.hideLoading();
            this.setData({ result });
            return;
          }
        } catch (apiError) {
          console.log('API搜索失败，使用本地搜索:', apiError);
        }

        for (let i = 0; i < site_data.length; i++) {
          for (let j = 0; j < (site_data[i].list || []).length; j++) {
            const data = site_data[i].list[j];
            const kw = String(content).trim();
            if ((data.name && data.name.includes(kw)) || (data.aliases && data.aliases.includes(kw))) {
              result.push(data);
            }
          }
        }

        wx.hideLoading();
        this.setData({ result });
        if (result.length === 0) {
          wx.showToast({ icon: 'none', title: '未找到结果' });
        }
      } catch (err) {
        wx.hideLoading();
        wx.showToast({ icon: 'none', title: '搜索失败，请重试' });
      }
    } else {
      wx.showToast({ icon: 'error', title: '请输入内容' });
    }
  },

  goHistorySearch(e) {
    this.setData({ content: e.currentTarget.dataset.postname });
    this.goSearch();
  },

  tapback(e) {
    const data = e.currentTarget.dataset;
    const search_id = this.data.search_id;
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    if (search_id == 1) {
      prevPage.setData({ start: data });
    } else {
      prevPage.setData({ end: data });
    }
    wx.navigateBack({});
  },

  remove() {
    wx.showModal({
      content: '确认清除所有历史记录?',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorage({
            key: 'historyStorage',
            success: () => {
              this.setData({ historyStorage: [], historyStorageShow: false });
            },
          });
        }
      },
    });
  },
});
