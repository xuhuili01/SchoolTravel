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
        const weatherIcon = _this.getWeatherIcon(res.data.now.icon);
        _this.setData({
          now: res.data.now,
          weatherIcon: weatherIcon,
        });
      },
    });
  },

  // 获取天气图标
  getWeatherIcon(iconCode) {
    const iconMap = {
      100: '☀️', // 晴
      101: '🌤️', // 多云
      102: '⛅', // 少云
      103: '☁️', // 阴
      104: '🌫️', // 阴
      200: '🌬️', // 有风
      201: '💨', // 平静
      202: '💨', // 微风
      203: '💨', // 和风
      204: '💨', // 清风
      205: '💨', // 强风/劲风
      206: '💨', // 疾风
      207: '💨', // 大风
      208: '💨', // 烈风
      209: '💨', // 风暴
      210: '💨', // 狂爆风
      211: '💨', // 飓风
      212: '💨', // 龙卷风
      213: '💨', // 热带风暴
      300: '🌧️', // 阵雨
      301: '⛈️', // 强阵雨
      302: '⛈️', // 雷阵雨
      303: '⛈️', // 强雷阵雨
      304: '🌧️', // 雷阵雨伴有冰雹
      305: '🌧️', // 小雨
      306: '🌧️', // 中雨
      307: '🌧️', // 大雨
      308: '🌧️', // 极端降雨
      309: '🌧️', // 毛毛雨/细雨
      310: '🌧️', // 暴雨
      311: '🌧️', // 大暴雨
      312: '🌧️', // 特大暴雨
      313: '🌧️', // 冻雨
      314: '🌧️', // 小到中雨
      315: '🌧️', // 中到大雨
      316: '🌧️', // 大到暴雨
      317: '🌧️', // 暴雨到大暴雨
      318: '🌧️', // 大暴雨到特大暴雨
      399: '🌧️', // 雨
      400: '❄️', // 小雪
      401: '❄️', // 中雪
      402: '❄️', // 大雪
      403: '❄️', // 暴雪
      404: '🌨️', // 雨夹雪
      405: '🌨️', // 雨雪天气
      406: '🌨️', // 阵雨夹雪
      407: '🌨️', // 阵雪
      408: '❄️', // 小到中雪
      409: '❄️', // 中到大雪
      410: '❄️', // 大到暴雪
      499: '❄️', // 雪
      500: '🌫️', // 薄雾
      501: '🌫️', // 雾
      502: '🌫️', // 霾
      503: '🌫️', // 扬沙
      504: '🌫️', // 浮尘
      507: '🌫️', // 沙尘暴
      508: '🌫️', // 强沙尘暴
      509: '🌫️', // 浓雾
      510: '🌫️', // 强浓雾
      511: '🌫️', // 中度霾
      512: '🌫️', // 重度霾
      513: '🌫️', // 严重霾
      514: '🌫️', // 大雾
      515: '🌫️', // 特强浓雾
      900: '🌡️', // 热
      901: '🥶', // 冷
      999: '❓', // 未知
    };
    return iconMap[iconCode] || '❓';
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
