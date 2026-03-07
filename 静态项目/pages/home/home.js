// pages/home/home.js
import data from '@data/data';
import map from '@data/map';
import media from '@data/media';
import school from '@data/school';

const app = getApp();

Page({
  /**
   * 页面的初始数据
   */
  data: {
    miniprogram_name: data.miniprogram_name,
    school_information: school.school_information,

    guanwei: school.guanwei,
    AppID: school.AppID,

    laba: media.laba,
    school_logo: media.school_logo,

    function_buttons: media.function_buttons,

    wave: media.wave,

    label: media.label,

    magazine: media.magazine,
    school: media.school,
    information: media.information,
    notes: media.notes,
    admin: media.admin,
    contact: media.contact,
    weather: media.weather,

    APIKEY: data.weatherKey,
    school_location:
      parseFloat(map.longitude).toFixed(2) + ',' + parseFloat(map.latitude).toFixed(2),

    background: media.swiper_background,

    indicatorDots: true, // 是否显示面板指示点
    indicatorColor: 'white', // 指示点颜色
    activeColor: '#2adce2', // 当前选中的指示点颜色
    autoplay: true, // 是否自动切换
    circular: true, // 是否采用衔接滑动
    interval: 3500, // 间隔时间
    duration: 1500, // 滑动时间

    dialogShow: false,
    weatherIcon: '', // 天气图标
    weatherText: '', // 天气文字
    buttons: [
      {
        text: '关闭',
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.getWeather();
  },

  // 图片比例 - 已改为固定高度，此方法仅用于图片加载事件
  imgHeight(e) {
    // 不再动态计算swiper高度，使用固定高度
  },

  // 公众号二维码
  towechat(e) {
    let img = e.currentTarget.dataset.img;
    wx.previewImage({
      current: img,
      urls: this.data.guanwei.map(item => item.img),
    });
  },

  // 跳转小程序
  toMiniProgram(e) {
    let appId = e.currentTarget.dataset.appId;
    wx.navigateToMiniProgram({
      appId,
    });
  },

  // 获取天气
  getWeather() {
    var _this = this;
    wx.request({
      url: 'https://devapi.qweather.com/v7/weather/now',
      data: {
        location: this.data.school_location,
        key: this.data.APIKEY,
      },
      success(res) {
        const weatherData = _this.getWeatherData(res.data.now.icon);
        _this.setData({
          now: res.data.now,
          weatherIcon: weatherData.icon,
          weatherText: weatherData.text,
        });
      },
    });
  },

  // 获取天气图标和文字
  getWeatherData(iconCode) {
    const weatherMap = {
      100: { icon: '☀️', text: '晴' },
      101: { icon: '🌤️', text: '多云' },
      102: { icon: '⛅', text: '少云' },
      103: { icon: '☁️', text: '阴' },
      104: { icon: '🌫️', text: '阴天' },
      200: { icon: '🌬️', text: '有风' },
      201: { icon: '💨', text: '平静' },
      202: { icon: '💨', text: '微风' },
      203: { icon: '💨', text: '和风' },
      204: { icon: '💨', text: '清风' },
      205: { icon: '💨', text: '强风' },
      206: { icon: '💨', text: '疾风' },
      207: { icon: '💨', text: '大风' },
      208: { icon: '💨', text: '烈风' },
      209: { icon: '💨', text: '风暴' },
      210: { icon: '💨', text: '狂暴风' },
      211: { icon: '💨', text: '飓风' },
      212: { icon: '💨', text: '龙卷风' },
      213: { icon: '💨', text: '热带风暴' },
      300: { icon: '🌧️', text: '阵雨' },
      301: { icon: '⛈️', text: '强阵雨' },
      302: { icon: '⛈️', text: '雷阵雨' },
      303: { icon: '⛈️', text: '强雷阵雨' },
      304: { icon: '🌧️', text: '雷阵雨伴冰雹' },
      305: { icon: '🌧️', text: '小雨' },
      306: { icon: '🌧️', text: '中雨' },
      307: { icon: '🌧️', text: '大雨' },
      308: { icon: '🌧️', text: '极端降雨' },
      309: { icon: '🌧️', text: '细雨' },
      310: { icon: '🌧️', text: '暴雨' },
      311: { icon: '🌧️', text: '大暴雨' },
      312: { icon: '🌧️', text: '特大暴雨' },
      313: { icon: '🌧️', text: '冻雨' },
      314: { icon: '🌧️', text: '小到中雨' },
      315: { icon: '🌧️', text: '中到大雨' },
      316: { icon: '🌧️', text: '大到暴雨' },
      317: { icon: '🌧️', text: '暴雨到大暴雨' },
      318: { icon: '🌧️', text: '大暴雨到特大暴雨' },
      399: { icon: '🌧️', text: '雨' },
      400: { icon: '❄️', text: '小雪' },
      401: { icon: '❄️', text: '中雪' },
      402: { icon: '❄️', text: '大雪' },
      403: { icon: '❄️', text: '暴雪' },
      404: { icon: '🌨️', text: '雨夹雪' },
      405: { icon: '🌨️', text: '雨雪天气' },
      406: { icon: '🌨️', text: '阵雨夹雪' },
      407: { icon: '🌨️', text: '阵雪' },
      408: { icon: '❄️', text: '小到中雪' },
      409: { icon: '❄️', text: '中到大雪' },
      410: { icon: '❄️', text: '大到暴雪' },
      499: { icon: '❄️', text: '雪' },
      500: { icon: '🌫️', text: '薄雾' },
      501: { icon: '🌫️', text: '雾' },
      502: { icon: '🌫️', text: '霾' },
      503: { icon: '🌫️', text: '扬沙' },
      504: { icon: '🌫️', text: '浮尘' },
      507: { icon: '🌫️', text: '沙尘暴' },
      508: { icon: '🌫️', text: '强沙尘暴' },
      509: { icon: '🌫️', text: '浓雾' },
      510: { icon: '🌫️', text: '强浓雾' },
      511: { icon: '🌫️', text: '中度霾' },
      512: { icon: '🌫️', text: '重度霾' },
      513: { icon: '🌫️', text: '严重霾' },
      514: { icon: '🌫️', text: '大雾' },
      515: { icon: '🌫️', text: '特强浓雾' },
      900: { icon: '🌡️', text: '热' },
      901: { icon: '🥶', text: '冷' },
      999: { icon: '❓', text: '未知' },
    };
    return weatherMap[iconCode] || { icon: '❓', text: '未知' };
  },

  // 点击图片可查看
  lookPhoto(e) {
    var url = e.target.dataset.src;
    wx.previewImage({
      current: url, // 当前显示图片的http链接
      urls: this.data.background, // 需要预览的图片http链接列表
    });
  },

  // 跳转到地图页
  map() {
    wx.switchTab({
      url: '../map/map',
    });
  },

  // 跳转到校园导览页面
  schoolGuide() {
    wx.switchTab({
      url: '../map/map',
    });
  },

  // 跳转到预约页面
  booking() {
    wx.navigateTo({
      url: '/package-booking/pages/booking/booking',
      fail: err => {
        console.error('跳转预约参观失败:', err);
      },
    });
  },

  // 跳转到文脉寻踪页面
  site() {
    wx.navigateTo({
      url: '/package-map/pages/site/site',
    });
  },

  // 跳转到互动交流页面
  aiChat() {
    console.log('点击互动交流按钮');
    wx.switchTab({
      url: '../interaction/interaction',
      fail: err => {
        console.error('跳转失败:', err);
      },
      success: () => {
        console.log('跳转成功');
      },
    });
  },

  // 友情链接
  link() {
    this.setData({
      dialogShow: true,
    });
  },

  // 关闭 mp-dialog 会话框
  mapmarker(e) {
    this.setData({
      dialogShow: false,
    });
  },

  // 学校简介
  tointroduction() {
    wx.navigateTo({
      url: '/package-home/pages/home/introduction/introduction',
    });
  },

  // 跳转到失物招领页面
  lostfound() {
    wx.navigateTo({
      url: '/package-booking/pages/booking/lostfound/lostfound',
      fail: err => {
        console.error('跳转失物招领失败:', err);
      },
    });
  },
});
