// pages/interaction/points/points.js
const pointsApi = require('./points_api.js');
const interactionData = require('../../../data/interaction.js');
const auth = require('../../../../utils/auth.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    currentPoints: 0,
    isCheckedIn: false,
    currentTab: 0,
    pointsRules: [],
    pointsRewards: [],
    exchangeHistory: [],
    pointsRecords: [],
  },

  formatDateTime(dateValue) {
    if (!dateValue) return '';
    const d = new Date(dateValue);
    if (Number.isNaN(d.getTime())) return String(dateValue);
    const pad = n => (n < 10 ? `0${n}` : String(n));
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  },

  normalizeExchangeHistory(history, rewards) {
    const safeHistory = Array.isArray(history) ? history : [];
    const safeRewards = Array.isArray(rewards) ? rewards : [];
    const rewardMap = new Map(safeRewards.map(r => [r.id, r]));

    return safeHistory.map(item => {
      const rewardId = item.rewardId ?? item.id;
      const reward = rewardMap.get(rewardId);
      return {
        ...item,
        rewardId: item.rewardId ?? rewardId,
        name: item.name || reward?.name || '',
        date: item.date || this.formatDateTime(item.createTime),
        status: item.status || '待处理',
      };
    });
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    console.log('积分页面加载');

    // 先加载积分规则（静态数据）
    this.setData({
      pointsRules: interactionData.points_rules,
      pointsRewards: interactionData.points_rewards,
    });

    console.log('积分规则数据:', interactionData.points_rules);
    console.log('积分兑换数据:', interactionData.points_rewards);

    // 检查登录状态
    if (!auth.checkLogin()) {
      this.wechatLogin();
      return;
    }

    // 从API加载数据
    this.loadPointsData();
    this.loadRewards();
    this.loadExchangeHistory();

    // 监听从其他页面发送的积分更新事件
    this.setupEventListeners();
  },

  /**
   * 微信登录
   */
  wechatLogin() {
    wx.login({
      success: res => {
        if (res.code) {
          wx.getUserProfile({
            desc: '用于完善用户资料',
            success: userRes => {
              const authUtil = require('../../../utils/auth.js');
              authUtil
                .wechatLogin(res.code, userRes.userInfo)
                .then(() => {
                  this.loadPointsData();
                  this.loadRewards();
                  this.loadExchangeHistory();
                })
                .catch(err => {
                  console.error('登录失败:', err);
                });
            },
          });
        }
      },
    });
  },

  /**
   * 设置事件监听器
   */
  setupEventListeners() {
    // 监听从其他页面发送的积分更新事件
    const eventChannel = this.getOpenerEventChannel();
    if (eventChannel) {
      eventChannel.on('pointsUpdate', data => {
        console.log('收到积分更新事件:', data);
        this.setData({
          currentPoints: data.points,
        });
      });

      eventChannel.on('shareSuccess', data => {
        console.log('收到分享成功事件:', data);
        // 分享成功后刷新积分
        this.loadPointsData();
      });
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    // 再次加载数据，确保数据最新
    if (auth.checkLogin()) {
      this.loadPointsData();
      this.loadRewards();
      this.loadExchangeHistory();
    }
  },

  /**
   * 从API加载积分数据
   */
  async loadPointsData() {
    try {
      // 获取积分总数
      const pointsResult = await pointsApi.getTotalPoints();
      this.setData({
        currentPoints: pointsResult.points || 0,
      });

      // 获取积分记录
      const records = await pointsApi.getPointsRecords();
      this.setData({
        pointsRecords: records || [],
      });

      // 检查今日是否已签到
      const today = new Date().toDateString();
      const todayRecord = records.find(r => {
        const recordDate = new Date(r.createTime).toDateString();
        return recordDate === today && r.actionType === '每日签到';
      });
      this.setData({
        isCheckedIn: !!todayRecord,
      });
    } catch (error) {
      console.error('加载积分数据失败:', error);
      // 如果API失败，使用本地存储作为备用
      const currentPoints = wx.getStorageSync('userPoints') || 0;
      this.setData({
        currentPoints: currentPoints,
      });
    }
  },

  /**
   * 加载奖励列表
   */
  async loadRewards() {
    try {
      const rewards = await pointsApi.getRewards();
      const normalizedRewards = (rewards && rewards.length > 0 ? rewards : interactionData.points_rewards).map(
        item => ({
          ...item,
          img: item.img || item.image || '/images/xiaohui.png',
          desc: item.desc || item.description || '',
        }),
      );
      this.setData({
        pointsRewards: normalizedRewards,
      });
      this.setData({
        exchangeHistory: this.normalizeExchangeHistory(this.data.exchangeHistory, normalizedRewards),
      });
    } catch (error) {
      console.error('加载奖励列表失败:', error);
      // 如果API失败，使用静态数据作为备用
      const normalizedRewards = (interactionData.points_rewards || []).map(item => ({
        ...item,
        img: item.img || item.image || '/images/xiaohui.png',
        desc: item.desc || item.description || '',
      }));
      this.setData({
        pointsRewards: normalizedRewards,
      });
      this.setData({
        exchangeHistory: this.normalizeExchangeHistory(this.data.exchangeHistory, normalizedRewards),
      });
    }
  },

  /**
   * 加载兑换历史
   */
  async loadExchangeHistory() {
    try {
      const history = await pointsApi.getExchangeRecords();
      this.setData({
        exchangeHistory: this.normalizeExchangeHistory(history || [], this.data.pointsRewards),
      });
    } catch (error) {
      console.error('加载兑换历史失败:', error);
      // 如果API失败，使用本地存储作为备用
      const exchangeHistory = wx.getStorageSync('exchangeHistory') || [];
      this.setData({
        exchangeHistory: this.normalizeExchangeHistory(exchangeHistory, this.data.pointsRewards),
      });
    }
  },

  /**
   * 切换标签
   */
  switchTab(e) {
    const index = Number(e.currentTarget.dataset.index);
    console.log('切换标签，当前索引:', index);
    this.setData({
      currentTab: index,
    });
    console.log('切换后 currentTab:', this.data.currentTab);
  },

  /**
   * 每日签到
   */
  async handleSignIn() {
    if (this.data.isCheckedIn) {
      wx.showToast({
        title: '今日已签到',
        icon: 'none',
      });
      return;
    }

    try {
      wx.showLoading({ title: '签到中...' });
      const result = await pointsApi.signIn();

      if (result.success) {
        this.setData({
          isCheckedIn: true,
          currentPoints: result.points,
        });
        wx.showToast({
          title: '签到成功！',
          icon: 'success',
        });
        // 刷新积分记录
        this.loadPointsData();
      } else {
        wx.showToast({
          title: result.message || '签到失败',
          icon: 'none',
        });
      }
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('签到失败:', error);
      wx.showToast({
        title: '签到失败，请重试',
        icon: 'none',
      });
    }
  },

  /**
   * 兑换奖励
   */
  async handleExchange(e) {
    const rewardId = e.currentTarget.dataset.id;
    const reward = this.data.pointsRewards.find(r => r.id === rewardId);

    if (!reward) {
      wx.showToast({
        title: '奖励不存在',
        icon: 'none',
      });
      return;
    }

    if (this.data.currentPoints < reward.points) {
      wx.showToast({
        title: '积分不足',
        icon: 'none',
      });
      return;
    }

    wx.showModal({
      title: '确认兑换',
      content: `确定要兑换"${reward.name}"吗？将消耗${reward.points}积分。`,
      success: async res => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: '兑换中...' });
            await pointsApi.exchangeReward(rewardId);

            wx.showToast({
              title: '兑换成功！',
              icon: 'success',
            });

            // 刷新数据
            this.loadPointsData();
            this.loadRewards();
            this.loadExchangeHistory();
          } catch (error) {
            console.error('兑换失败:', error);
            wx.showToast({
              title: error.message || '兑换失败',
              icon: 'none',
            });
          } finally {
            wx.hideLoading();
          }
        }
      },
    });
  },

  /**
   * 图片加载失败处理
   */
  imageError(e) {
    const index = e.currentTarget.dataset.index;
    console.log('图片加载失败，索引:', index);
    // 使用默认图片
    const pointsRewards = this.data.pointsRewards;
    if (pointsRewards[index]) {
      pointsRewards[index].img = '/images/xiaohui.png';
      this.setData({ pointsRewards });
    }
  },
});
