// pages/site/site.js
import media from '@data/media';
const siteApi = require('../../../pages/map/site_api.js');

const app = getApp();

Page({
  data: {
    tag: media.tag,
    little_location: media.little_location,
    all_site_data: [],
    site_data: [],

    category: 0,

    id: null,
    card: { name: '' },
    dialogShow: false,
    buttons: [
      { text: '设为起点' },
      { text: '设为终点' },
    ],

    campus_list: [],
    campus_name_list: [],
    campus_id: 0,
    choose: 0,

    loading: true,
    loadError: false,
  },

  onLoad(options) {
    this.loadSiteData();
  },

  /** 从 API 加载地点数据（与地图页一致，保证管理端修改能同步） */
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
        campus_list,
        campus_name_list,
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

    this.setData({
      choose,
      campus_id,
      category: 0,
      site_data,
    });
  },

  changeCategory(e) {
    this.setData({
      category: Number(e.currentTarget.id),
    });
  },

  click(e) {
    const card = e.currentTarget.dataset;
    const id = e.currentTarget.id;
    this.setData({ dialogShow: true, card, id });
  },

  lookPhoto(e) {
    const url = e.target.dataset.src;
    wx.previewImage({ current: url, urls: [url] });
  },

  mapmarker(e) {
    this.setData({ dialogShow: false });
    const id = this.data.id;
    const category = this.data.category;
    const site_data = this.data.site_data;
    const site = site_data[category]?.list?.[id];
    if (!site) return;

    const choose = e.detail.item.text;
    if (choose === '设为终点') {
      wx.setStorageSync('end', site);
    } else {
      wx.setStorageSync('start', site);
    }
    wx.switchTab({ url: '/pages/map/map' });
  },
});
