// pages/culture/culture.js
const cultureApi = require('./culture_api.js');

// 默认文化标签（从后端动态获取，这里仅作初始空值）
const DEFAULT_TAGS = ['桥梁', '水系', '学术', '雕塑', '经济学', '休闲', '景观', '文化'];

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 生态文化园数据
    ecological_garden: [],
    // 校史知识库数据
    school_history: [],
    // 文化特色数据（从API加载）
    cultural_features: [],
    // 文化标签（从后端动态获取）
    cultural_tags: [],
    // 当前选中的tab
    currentTab: 0,
    // tab列表
    tabs: ['生态文化园', '校史知识库', '文化特色'],
    // 搜索相关
    searchKeyword: '',
    searchResults: [],
    isSearching: false,
    // 筛选相关
    selectedTags: [],
    tagSelected: {},
    isDropdownOpen: false,
    filteredData: [],
    loading: false,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('culture页面加载完成');

    // 从API加载数据
    this.loadCultureData();
  },

  /**
   * 从API加载文化数据 - 纯后端化，去掉静态兜底
   */
  async loadCultureData() {
    try {
      this.setData({ loading: true });

      // 并行加载生态文化园、校史、文化特色数据
      const [spots, history, features] = await Promise.all([
        cultureApi.getEcologicalGarden(),
        cultureApi.getSchoolHistory(),
        cultureApi.getCulturalFeatures(),
      ]);

      // 转换后端数据格式为前端格式
      const formattedSpots = this.formatSpotData(spots || []);
      const formattedHistory = this.formatHistoryData(history || []);
      const formattedFeatures = this.formatFeatureData(features || []);
      
      // 从景点数据中提取所有标签
      const allTags = this.extractTags(formattedSpots);

      // 初始化标签选择状态
      const tagSelected = {};
      allTags.forEach(tag => {
        tagSelected[tag] = false;
      });

      this.setData({
        ecological_garden: formattedSpots,
        school_history: formattedHistory,
        cultural_features: formattedFeatures,
        cultural_tags: allTags,
        tagSelected,
        filteredData: formattedSpots, // 默认显示第一个tab
      });

      console.log('文化数据加载成功:', spots.length, '个景点,', history.length, '条校史');
    } catch (error) {
      console.error('加载文化数据失败:', error);
      wx.showToast({
        title: '数据加载失败',
        icon: 'none',
        duration: 2000,
      });
      // 不再使用静态数据兜底，显示空状态
      this.setData({
        filteredData: [],
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  /**
   * 从景点数据中提取所有标签
   */
  extractTags(spots) {
    const tagSet = new Set();
    spots.forEach(spot => {
      if (spot.tags && Array.isArray(spot.tags)) {
        spot.tags.forEach(tag => tagSet.add(tag));
      }
    });
    return Array.from(tagSet);
  },

  /**
   * 转换景点数据格式（后端->前端）
   */
  formatSpotData(spots) {
    return spots.map(item => ({
      id: item.id,
      name: item.name,
      img: item.image,
      desc: item.description,
      location: item.location,
      cultural_value: item.culturalValue,
      tags: item.tags ? item.tags.split(',') : [],
      best_time: item.bestTime,
      features: item.features ? JSON.parse(item.features) : [],
    }));
  },

  /**
   * 转换校史数据格式（后端->前端）
   */
  formatHistoryData(history) {
    const formatted = history.map(item => ({
      id: item.id,
      title: item.title,
      content: item.content,
      year: item.year,
      period: item.period,
      images: item.images ? JSON.parse(item.images) : [],
      significance: item.significance,
    }));
    
    // 将"精神传承"移到列表最后
    const spiritualIndex = formatted.findIndex(item => item.title === '精神传承');
    if (spiritualIndex > -1) {
      const spiritualItem = formatted.splice(spiritualIndex, 1)[0];
      formatted.push(spiritualItem);
    }
    
    return formatted;
  },

  /**
   * 转换文化特色数据格式（后端->前端）
   */
  formatFeatureData(features) {
    return features.map(item => ({
      id: item.id,
      title: item.title,
      content: item.content,
      icon: item.icon,
      description: item.description,
      significance: item.significance,
    }));
  },

  /**
   * 获取当前tab的数据
   */
  getCurrentTabData() {
    let data;
    switch (this.data.currentTab) {
      case 0:
        data = this.data.ecological_garden;
        break;
      case 1:
        data = this.data.school_history;
        break;
      case 2:
        data = this.data.cultural_features;
        break;
      default:
        data = [];
    }
    return data || [];
  },

  /**
   * 切换标签
   */
  switchTab(e) {
    const index = e.currentTarget.dataset.index;

    // 先更新currentTab，再获取对应数据
    this.setData({
      currentTab: index,
      searchKeyword: '',
      selectedTags: [],
    });

    // 重置标签选择状态（使用动态标签）
    const tagSelected = {};
    this.data.cultural_tags.forEach(tag => {
      tagSelected[tag] = false;
    });

    // 获取新标签对应的数据
    let newData;
    switch (index) {
      case 0:
        newData = this.data.ecological_garden;
        break;
      case 1:
        newData = this.data.school_history;
        break;
      case 2:
        newData = this.data.cultural_features;
        break;
      default:
        newData = [];
    }

    this.setData({
      tagSelected,
      filteredData: newData || [],
    });
  },

  /**
   * 搜索
   */
  onSearchInput(e) {
    const keyword = e.detail.value;
    this.setData({
      searchKeyword: keyword,
    });
    this.filterData();
  },

  /**
   * 清除搜索
   */
  clearSearch() {
    this.setData({
      searchKeyword: '',
      isSearching: false,
    });
    this.filterData();
  },

  /**
   * 切换下拉展开/收起
   */
  toggleDropdown() {
    this.setData({
      isDropdownOpen: !this.data.isDropdownOpen,
    });
  },

  /**
   * 重置筛选条件
   */
  resetFilters() {
    const tagSelected = {};
    this.data.cultural_tags.forEach(tag => {
      tagSelected[tag] = false;
    });
    this.setData({
      selectedTags: [],
      tagSelected,
    });
    this.filterData();
  },

  /**
   * 切换标签筛选
   */
  toggleTag(e) {
    const tag = e.currentTarget.dataset.tag;
    const tagSelected = { ...this.data.tagSelected };
    tagSelected[tag] = !tagSelected[tag];

    const selectedTags = [];
    Object.keys(tagSelected).forEach(key => {
      if (tagSelected[key]) {
        selectedTags.push(key);
      }
    });

    this.setData({
      tagSelected,
      selectedTags,
    });
    this.filterData();
  },

  /**
   * 筛选数据
   */
  filterData() {
    let data = this.getCurrentTabData();
    const { searchKeyword, selectedTags } = this.data;

    // 关键词搜索
    if (searchKeyword) {
      data = data.filter(item => {
        const title = item.title || item.name || '';
        const content = item.content || item.description || '';
        const searchText = (title + content).toLowerCase();
        return searchText.includes(searchKeyword.toLowerCase());
      });
    }

    // 标签筛选（仅对生态文化园有效）
    if (selectedTags.length > 0 && this.data.currentTab === 0) {
      data = data.filter(item => {
        const tags = item.tags || [];
        return selectedTags.some(tag => tags.includes(tag));
      });
    }

    this.setData({
      filteredData: data,
      isSearching: !!searchKeyword,
    });
  },

  /**
   * 跳转到详情页
   */
  goToDetail(e) {
    const id = e.currentTarget.dataset.id;
    const type =
      e.currentTarget.dataset.type ||
      (this.data.currentTab === 0 ? 'garden' : this.data.currentTab === 1 ? 'history' : 'feature');

    wx.navigateTo({
      url: `/package-culture/pages/culture/detail/detail?id=${id}&type=${type}`,
    });
  },

  /**
   * 分享
   */
  onShareAppMessage() {
    return {
      title: '校园文化导览',
      path: '/pages/culture/culture',
    };
  },
});
