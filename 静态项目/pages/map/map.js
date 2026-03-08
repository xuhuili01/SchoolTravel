// pages/map/map.js
import media from '@data/media';
const siteApi = require('./site_api.js');

// 腾讯位置服务API Key
const MAP_KEY = 'ZQWBZ-NQBLV-W7CPF-U7QIR-5HBNQ-AOFUE';

// 引入SDK核心类
const QQMapWX = require('@libs/qqmap-wx-jssdk.min');

// 实例化API核心类
const qqmapsdk = new QQMapWX({
  key: MAP_KEY, // 必填
});

const app = getApp();

Page({
  /**
   * 页面的初始数据
   */
  data: {
    mode: 'walking',

    scrollLeft: 0,

    category: 1,
    site: 0,

    // 图片
    location: media.location,
    use: media.use,
    restore: media.restore,

    exchange: media.exchange,
    map_bottom: media.map_bottom,
    Marker3_Activated: media.Marker3_Activated,
    startImg: media.start,
    endImg: media.end,
    car: media.car,
    person: media.person,
    bike: media.bike,
    jiantou: media.jiantou,

    // 自定义图层、地图（初始为空，从API加载）
    groundoverlay: null,
    boundary: {},

    // 默认地点（初始为空，从API加载）
    default_point: { name: '', latitude: 0, longitude: 0 },

    // 地点数据（从API加载）
    all_site_data: [],
    site_data: [],

    // 地图相关属性（初始默认值，从API加载后更新）
    latitude: 30.418,
    longitude: 114.435,
    scale: 16,
    minscale: 15.7,
    showLocation: true,
    enablepoi: true,
    markers: [],
    polyline: [],
    // 闭合多边形（学校边界范围）
    polygons: null,
    points: [],

    mylocationmarker: null,

    duration: 0,
    distance: 0,
    steps: [],

    card: { name: '' },

    // 起点、终点的坐标和名称
    start: {
      name: '',
      latitude: '',
      longitude: '',
    },
    end: {
      name: '',
      latitude: '',
      longitude: '',
    },

    // dialog会话框属性
    dialogShow_site: false,
    dialogShow_category: false,
    dialogShow_road: false,
    buttons: [
      {
        text: '设为起点',
      },
      {
        text: '设为终点',
      },
    ],
    button: [
      {
        text: '关闭',
      },
    ],

    static: {
      currentTarget: {
        id: 0,
      },
    },
    isAtSchool: false,

    campus_list: [],
    campus_name_list: [],
    campus_id: 0,
    choose: 0,

    // 新增功能：地图交互增强
    showSearchPanel: false, // 搜索面板显示状态
    searchKeyword: '', // 搜索关键词
    searchResults: [], // 搜索结果
    showRouteInfo: false, // 路线信息显示状态
    routeDetails: '', // 路线详细信息
    showBuildingInfo: false, // 建筑信息显示状态
    currentBuilding: null, // 当前选中的建筑信息
    mapControls: [
      // 地图控制按钮
      { id: 'location', text: '定位', icon: media.location, active: true },
      { id: 'search', text: '搜索', icon: media.search, active: false },
      { id: 'route', text: '路线', icon: media.route, active: false },
      { id: 'layers', text: '图层', icon: media.layers, active: false },
    ],
    mapLayer: 'standard', // 地图图层类型：standard, satellite, hybrid
    buildingMarkers: [], // 建筑标记点
    favoritePlaces: [], // 收藏地点
    showFavorites: false, // 显示收藏列表
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    wx.showLoading({
      title: '加载地图数据...',
      mask: true,
    });

    // 从API加载地图数据
    this.loadSiteData()
      .then(() => {
        this.init();
        wx.hideLoading();
      })
      .catch((error) => {
        console.error('地图数据加载失败:', error);
        wx.hideLoading();
        wx.showToast({
          title: '地图数据加载失败',
          icon: 'none',
          duration: 2000,
        });
      });
  },

  /**
   * 从API加载地点数据
   */
  async loadSiteData() {
    try {
      const campusData = await siteApi.getAllCampusData();

      if (campusData && campusData.length > 0) {
        // 转换后端数据为前端格式
        const formattedData = campusData.map(campus => ({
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

        this.setData({
          all_site_data: formattedData,
        });

        console.log('地图数据加载成功:', formattedData.length, '个校区');
      } else {
        throw new Error('地图数据为空');
      }
    } catch (error) {
      console.error('加载地图数据失败:', error);
      throw error;
    }
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    const get_start = wx.getStorageSync('start');
    const get_end = wx.getStorageSync('end');
    if (get_start) {
      var start = {
        name: get_start.name,
        latitude: get_start.latitude,
        longitude: get_start.longitude,
      };
      this.setData({
        start,
      });
      wx.clearStorageSync();
    }
    if (get_end) {
      var end = {
        name: get_end.name,
        latitude: get_end.latitude,
        longitude: get_end.longitude,
      };
      this.setData({
        end,
      });
      wx.clearStorageSync();
    }

    // 加载收藏地点
    this.loadFavoritePlaces();
  },

  init() {
    const all_site_data = this.data.all_site_data;
    
    // 检查是否有数据
    if (!all_site_data || all_site_data.length === 0) {
      console.warn('地图数据为空，无法初始化');
      return;
    }
    
    const campus_name_list = all_site_data.map(item => item.name);
    const campus_list = all_site_data.map(item => ({
      id: item.id,
      name: item.name,
    }));

    const choose = this.data.choose;
    const campus_id = campus_list[choose]?.id;
    const campus = all_site_data.find(item => item.id === campus_id);
    
    if (!campus) {
      console.warn('未找到校区数据');
      return;
    }
    
    const site_data = campus?.category_list || [];

    const s_id = campus.site_id || [2, 1];

    const points = campus.range || [];
    const isUseMap = campus.isUseMapImg || false;
    const img = campus.img || '';
    const bounds = campus.bounds || {};
    
    // 更新地图中心坐标
    const latitude = campus.latitude || 30.418;
    const longitude = campus.longitude || 114.435;
    
    const groundoverlay = isUseMap && bounds
      ? {
          src: img,
          opacity: bounds.opacity || 0.8,
          bounds: {
            southwest: {
              longitude: Number(bounds.west) || 0,
              latitude: Number(bounds.south) || 0,
            },
            northeast: {
              longitude: Number(bounds.east) || 0,
              latitude: Number(bounds.north) || 0,
            },
          },
        }
      : null;

    this.setData({
      campus_list,
      campus_name_list,
      site_data,
      s_id,
      points,
      groundoverlay,
      latitude,
      longitude,
    });

    if (!isUseMap) {
      let polygons = [
        {
          points,
          fillColor: '#d5dff233', // 填充颜色：淡蓝色，7-8位为十六进制透明度00-FF
          strokeColor: '#789cff', // 描边颜色：较深的淡蓝色
          strokeWidth: 2, // 描边宽度
        },
      ];
      this.setData({
        polygons,
      });
    } else {
      this.map();
    }

    this.getDefaultSite();
  },

  // 初始化地图
  map() {
    let groundoverlay = this.data.groundoverlay;
    this.mapCtx = wx.createMapContext('map');
    this.mapCtx.addGroundOverlay({
      id: 0,
      src: groundoverlay.src,
      bounds: groundoverlay.bounds,
      opacity: groundoverlay.opacity, // 图层透明度
    });
    // this.mapCtx.setBoundary({
    //   southwest: { // 西南角
    //     latitude: _this.data.boundary.southwest_latitude,
    //     longitude: _this.data.boundary.southwest_longitude,
    //   },
    //   northeast: { // 东北角
    //     latitude: _this.data.boundary.northeast_latitude,
    //     longitude: _this.data.boundary.northeast_longitude,
    //   }
    // })
    this.mapCtx.initMarkerCluster({
      enableDefaultStyle: true, // 启用默认的聚合样式
      zoomOnClick: false, // 点击已经聚合的标记点时是否实现聚合分离，点击后，标记点出现在屏幕边缘
      gridSize: 30, // 聚合算法的可聚合距离
    });
  },

  getDefaultSite() {
    const s_id = this.data.s_id;
    const site_data = this.data.site_data;

    if (!site_data || site_data.length === 0) {
      console.warn('site_data为空，无法设置默认点位');
      this.setData({
        default_point: null,
      });
      return;
    }

    const categoryId = Array.isArray(s_id) ? Number(s_id[0]) : NaN;
    const siteId = Array.isArray(s_id) ? Number(s_id[1]) : NaN;

    let category = site_data.find(item => Number(item.id) === categoryId);
    if (!category) {
      category = site_data[0];
    }

    const list = Array.isArray(category?.list) ? category.list : [];
    let site = list.find(item => Number(item.id) === siteId);
    if (!site) {
      site = list[0] || null;
    }

    this.setData({
      default_point: site,
    });

    if (site) {
      this.location();
    } else {
      console.warn('分类下无点位，无法定位默认点');
    }
  },

  // 定位
  location() {
    var _this = this;
    var default_point = _this.data.default_point;
    var static_category = this.data.static;
    wx.getLocation({
      type: 'gcj02',
      isHighAccuracy: true,
      success(res) {
        var nowlatitude = res.latitude;
        var nowlongitude = res.longitude;
        console.log('当前位置坐标:', nowlatitude, nowlongitude);
        let testPoint = {
          latitude: nowlatitude,
          longitude: nowlongitude,
        };
        let polygon = _this.data.points;
        console.log('边界多边形点数:', polygon.length);
        let result = _this.isPointInPolygon(testPoint, polygon);
        console.log('是否在校内:', result);
        if (result) {
          _this.setData({
            isAtSchool: true,
          });

          let point = {
            name: '当前位置',
            latitude: nowlatitude,
            longitude: nowlongitude,
          };
          _this.set_default_point(point);
        } else {
          _this.setData({
            isAtSchool: false,
          });

          // 不在校内时，在默认位置（东门）显示标记
          let defaultPoint = _this.data.default_point;
          if (defaultPoint && defaultPoint.latitude && defaultPoint.longitude) {
            _this.setData({
              mylocationmarker: {
                id: 0,
                latitude: defaultPoint.latitude,
                longitude: defaultPoint.longitude,
                width: 25,
                height: 37,
                callout: {
                  content: ' ' + defaultPoint.name + ' ',
                  display: 'ALWAYS',
                  padding: 5,
                  borderRadius: 10,
                },
                joinCluster: true,
              },
            });
          } else {
            _this.setData({
              mylocationmarker: null,
            });
          }

          wx.showModal({
            title: '提示',
            content:
              '当前位置不在校区内\n坐标: ' +
              nowlatitude.toFixed(6) +
              ', ' +
              nowlongitude.toFixed(6) +
              '\n默认位置设为' +
              (_this.data.default_point?.name || '默认点位'),
            showCancel: false,
          });
        }
      },
      fail(err) {
        _this.setData({
          isAtSchool: false,
        });

        _this.set_default_point(default_point);
        wx.showToast({
          title: '请不要频繁定位\n5秒后再试试吧',
          icon: 'none',
          duration: 2000,
        });
      },
      complete(err) {
        _this.changeCategory(static_category);
      },
    });
  },

  /**
   * 判断点是否在多边形内部
   * @param {{longitude: number, latitude: number}} point - 待检测点
   * @param {{longitude: number, latitude: number}[]} polygon - 多边形顶点数组
   */
  isPointInPolygon(point, polygon) {
    // 预处理：全部转为数值
    const toNum = ({ longitude, latitude }) => ({
      longitude: +longitude,
      latitude: +latitude,
    });
    point = toNum(point);
    polygon = polygon.map(v => toNum(v));

    // 检查顶点
    for (const v of polygon) {
      if (
        Math.abs(v.longitude - point.longitude) < 1e-9 &&
        Math.abs(v.latitude - point.latitude) < 1e-9
      ) {
        return true;
      }
    }

    // 检查边
    const n = polygon.length;
    for (let i = 0; i < n; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % n];
      if (this.isPointOnSegment(point, a, b)) return true;
    }

    // 射线法核心逻辑
    let crossings = 0;
    for (let i = 0; i < n; i++) {
      const a = polygon[i];
      const b = polygon[(i + 1) % n];
      const [aLat, bLat] = [a.latitude, b.latitude];
      const pLat = point.latitude;

      // 边跨越射线时才处理
      if (aLat >= pLat === bLat >= pLat) continue;

      // 排除水平边
      if (aLat === bLat) continue;

      // 计算交点经度
      const t = (pLat - aLat) / (bLat - aLat);
      const intersectLon = a.longitude + t * (b.longitude - a.longitude);

      // 交点在射线右侧（经度更大）
      if (intersectLon > point.longitude + 1e-9) {
        crossings++;
      }
    }

    return crossings % 2 === 1;
  },

  /**
   * 判断点是否在多边形边上
   * @param {{longitude: number, latitude: number}} p - 待检测点
   * @param {{longitude: number, latitude: number}} a - 线段起点
   * @param {{longitude: number, latitude: number}} b - 线段终点
   */
  isPointOnSegment(p, a, b) {
    // 强制转换为数值
    const toNum = obj => ({
      longitude: +obj.longitude,
      latitude: +obj.latitude,
    });
    p = toNum(p);
    a = toNum(a);
    b = toNum(b);

    // 叉积判共线
    const cross =
      (p.longitude - a.longitude) * (b.latitude - a.latitude) -
      (p.latitude - a.latitude) * (b.longitude - a.longitude);
    if (Math.abs(cross) > 1e-9) return false;

    // 包围盒检查
    const minLon = Math.min(a.longitude, b.longitude);
    const maxLon = Math.max(a.longitude, b.longitude);
    const minLat = Math.min(a.latitude, b.latitude);
    const maxLat = Math.max(a.latitude, b.latitude);

    return (
      p.longitude >= minLon - 1e-9 &&
      p.longitude <= maxLon + 1e-9 &&
      p.latitude >= minLat - 1e-9 &&
      p.latitude <= maxLat + 1e-9
    );
  },

  set_default_point(default_point) {
    this.setData({
      mylocationmarker: {
        id: 0,
        // iconPath: "",
        latitude: default_point.latitude,
        longitude: default_point.longitude,
        width: 25,
        height: 37,
        callout: {
          content: ' ' + default_point.name + ' ',
          display: 'ALWAYS',
          padding: 5,
          borderRadius: 10,
        },
        joinCluster: true,
      },
    });
    if (this.data.start.name == '') {
      this.setData({
        start: {
          name: default_point.name,
          latitude: default_point.latitude,
          longitude: default_point.longitude,
        },
      });
    }
  },

  // 交换起点与终点
  exchange() {
    if (this.data.end.name != '') {
      let start = this.data.start;
      let end = this.data.end;
      if (start == end) {
        wx.showToast({
          title: '起点和终点不能相同',
          icon: 'none',
          duration: 2000,
        });
      } else {
        this.setData({
          end: start,
          start: end,
        });
        this.formSubmit();
      }
    } else {
      wx.showToast({
        title: '请选择终点！',
        icon: 'none',
        duration: 2000,
      });
    }
  },

  // 点击地图标记点时触发事件
  markertap(e) {
    if (this.data.polyline.length == 0) {
      if (e.markerId == 0) {
        var site = this.data.default_point;
      } else {
        var site = this.data.site_data[this.data.category].list[e.markerId - 1];
      }
      this.setData({
        dialogShow_site: true,
        card: site,
      });
    }
  },

  // 底部按钮（路线详情和地点类型）
  clickButton() {
    if (this.data.polyline.length == 0) {
      this.setData({
        dialogShow_category: true,
      });
    } else {
      this.setData({
        dialogShow_road: true,
      });
    }
  },

  // mpdialog “关闭” 按钮点击事件
  mapmarker_close() {
    this.setData({
      dialogShow_category: false,
      dialogShow_road: false,
    });
  },

  // 预览图片
  lookPhoto(e) {
    var url = e.target.dataset.src;
    wx.previewImage({
      current: url, // 当前显示图片的http链接
      urls: [url], // 需要预览的图片http链接列表
    });
  },

  // mpdialog “设为起点”和“设为终点” 按钮点击事件
  mapmarker_choose(e) {
    this.setData({
      dialogShow_site: false,
    });
    var choose = e.detail.item.text;
    var card = {
      name: this.data.card.name,
      latitude: this.data.card.latitude,
      longitude: this.data.card.longitude,
    };
    if (choose == '设为起点') {
      this.setData({
        start: card,
      });
    } else {
      this.setData({
        end: card,
      });
    }
  },

  // 切换校区
  changeCampus(e) {
    const choose = e.detail.value;
    this.setData({
      choose,
      category: 0,
    });

    this.init();
    this.restore();
  },

  // 切换地点类型
  changeCategory(e) {
    var category = e.currentTarget.id;
    let scrollLeft = (category - 1) * 60;
    this.setData({
      scrollLeft: scrollLeft,
      category: e.currentTarget.id,
      polyline: [],
    });

    let site_list = this.data.site_data[this.data.category].list;
    let markers = [];
    // 检查地点列表中是否包含默认地点（用于判断是否在校外且有默认地点）
    let judge = site_list.some(item => item == this.data.default_point);
    let index = site_list.findIndex(item => item == this.data.default_point);
    // 在校时，添加当前位置标记
    // 不在校时，仅当前地点类型下不存在默认地点,，添加当前位置标记
    if ((!judge || this.data.isAtSchool) && this.data.mylocationmarker) {
      markers.push(this.data.mylocationmarker);
    }

    for (let i = 0; i < site_list.length; i++) {
      let la = site_list[i].latitude;
      let lo = site_list[i].longitude;
      let name = site_list[i].name;
      let m = {
        id: i + 1,
        latitude: la,
        longitude: lo,
        iconPath: this.data.Marker3_Activated,
        width: 30,
        height: 30,
        callout: {
          content: ' ' + name + ' ',
          display: 'ALWAYS',
          padding: 5,
          borderRadius: 10,
        },
        joinCluster: true,
      };
      markers.push(m);
    }

    if (index >= 0 && this.data.mylocationmarker) {
      markers[index] = this.data.mylocationmarker;
    }

    this.setData({
      markers,
    });
    this.includePoints(markers);
  },

  // 缩放视野以包含所有给定的坐标点
  includePoints(markers) {
    this.mapCtx = wx.createMapContext('map');
    this.mapCtx.includePoints({
      padding: [100, 60, 60, 60],
      points: markers,
    });
  },

  // “还原” 按钮
  restore() {
    let e = {
      currentTarget: {
        id: this.data.category,
      },
    };
    this.changeCategory(e);
  },

  // 跳转至搜索页
  tosearch(e) {
    wx.navigateTo({
      url: '/package-map/pages/map/search/search?id=' + e.currentTarget.dataset.search_id,
    });
  },

  // 跳转至使用说明页
  toinstruction() {
    let name = this.data.default_point.name;
    wx.navigateTo({
      url: '/package-map/pages/map/instruction/instruction?name=' + name,
    });
  },

  modechoose(e) {
    let choose = e.target.dataset.choose;
    if (choose != this.data.mode) {
      this.setData({
        mode: choose,
      });
      this.formSubmit();
    }
  },

  // 触发表单提交事件，调用接口
  formSubmit() {
    var _this = this;

    if (this.data.end.name != '') {
      let start = this.data.start;
      let end = this.data.end;
      if (start.latitude == end.latitude && start.longitude == end.longitude) {
        wx.showToast({
          title: '起点和终点不能相同',
          icon: 'none',
          duration: 2000,
        });
      } else {
        // 调用距离计算接口
        qqmapsdk.direction({
          mode: _this.data.mode, // 可选值：'driving'（驾车）、'walking'（步行）、'bicycling'（骑行），不填默认：'driving',可不填
          // from参数不填默认当前地址
          from: start.latitude + ',' + start.longitude,
          to: end.latitude + ',' + end.longitude,
          success(res) {
            var ret = res;
            var duration = ret.result.routes[0].duration;
            var distance = ret.result.routes[0].distance;
            var coors = ret.result.routes[0].polyline,
              pl = [
                {
                  latitude: start.latitude,
                  longitude: start.longitude,
                },
              ];
            // 坐标解压（返回的点串坐标，通过前向差分进行压缩）
            var kr = 1000000;
            for (var i = 2; i < coors.length; i++) {
              coors[i] = Number(coors[i - 2]) + Number(coors[i]) / kr;
            }
            // 将解压后的坐标放入点串数组pl中
            for (var i = 0; i < coors.length; i += 2) {
              pl.push({
                latitude: coors[i],
                longitude: coors[i + 1],
              });
            }
            pl.push({
              latitude: end.latitude,
              longitude: end.longitude,
            });
            // 设置polyline属性，将路线显示出来,将解压坐标第一个数据作为起点
            _this.setData({
              polyline: [
                {
                  points: pl,
                  color: '#58c16c',
                  width: 10,
                  borderColor: '#2f693c',
                  borderWidth: 2,
                  arrowLine: true,
                },
              ],
              steps: ret.result.routes[0].steps,
              distance: distance,
              duration: duration,
            });
            _this.includePoints(pl);
            _this.moveAlong();
          },
        });
        let startImg = this.data.startImg;
        let endImg = this.data.endImg;
        // 根据出行方式选择对应的移动图标
        let moveIcon;
        switch (this.data.mode) {
          case 'walking':
            moveIcon = this.data.jiantou;
            break;
          case 'bicycling':
            moveIcon = this.data.jiantou;
            break;
          case 'driving':
          default:
            moveIcon = this.data.car;
            break;
        }
        this.setData({
          markers: [
            {
              id: 0,
              latitude: start.latitude,
              longitude: start.longitude,
              iconPath: startImg,
              width: 25,
              height: 37,
              callout: {
                content: ' ' + start.name + ' ',
                display: 'ALWAYS',
                padding: 5,
                borderRadius: 10,
              },
            },
            {
              id: 1,
              latitude: end.latitude,
              longitude: end.longitude,
              iconPath: endImg,
              width: 25,
              height: 37,
              callout: {
                content: ' ' + end.name + ' ',
                display: 'ALWAYS',
                padding: 5,
                borderRadius: 10,
              },
            },
            {
              id: 2,
              latitude: start.latitude,
              longitude: start.longitude,
              iconPath: moveIcon,
              width: 30,
              height: 30,
              callout: {
                content: ' 移动中 ',
                display: 'ALWAYS',
                padding: 5,
                borderRadius: 10,
              },
            },
          ],
        });
      }
    } else {
      wx.showToast({
        title: '请选择终点！',
        icon: 'none',
        duration: 2000,
      });
    }
  },

  // 轨迹回放
  moveAlong() {
    var _this = this;
    var markers = this.data.markers;
    var points = this.data.polyline[0].points;
    this.mapCtx = wx.createMapContext('map');
    this.mapCtx.moveAlong({
      markerId: 2,
      path: points,
      duration: 4000,
      autoRotate: true,
      success(res) {
        markers.pop();
        _this.setData({
          markers: markers,
        });
      },
    });
  },

  // ========== 新增地图交互功能 ==========

  // 切换地图控制按钮
  toggleMapControl(e) {
    const controlId = e.currentTarget.dataset.id;
    const controls = this.data.mapControls.map(control => ({
      ...control,
      active: control.id === controlId,
    }));

    this.setData({
      mapControls: controls,
      showSearchPanel: controlId === 'search',
      showRouteInfo: controlId === 'route',
      showFavorites: controlId === 'layers',
    });

    // 根据按钮类型执行相应操作
    switch (controlId) {
      case 'location':
        this.location();
        break;
      case 'search':
        this.showSearchPanel();
        break;
      case 'route':
        this.showRouteDetails();
        break;
      case 'layers':
        this.toggleMapLayers();
        break;
    }
  },

  // 显示搜索面板
  showSearchPanel() {
    this.setData({
      showSearchPanel: true,
      searchKeyword: '',
      searchResults: [],
    });
  },

  // 搜索地点
  searchPlaces(e) {
    const keyword = e.detail.value;
    if (!keyword.trim()) {
      this.setData({
        searchResults: [],
      });
      return;
    }

    const allPlaces = this.getAllPlaces();
    const results = allPlaces.filter(
      place => place.name.includes(keyword) || place.description?.includes(keyword),
    );

    this.setData({
      searchResults: results.slice(0, 10), // 限制结果数量
    });
  },

  // 获取所有地点数据
  getAllPlaces() {
    const allPlaces = [];
    const siteData = this.data.site_data;

    siteData.forEach(category => {
      category.list.forEach(place => {
        allPlaces.push({
          ...place,
          category: category.name,
        });
      });
    });

    return allPlaces;
  },

  // 选择搜索结果
  selectSearchResult(e) {
    const place = e.currentTarget.dataset.place;
    this.setData({
      showSearchPanel: false,
      searchKeyword: '',
      searchResults: [],
    });

    // 在地图上显示选中的地点
    this.showPlaceOnMap(place);
  },

  // 在地图上显示地点
  showPlaceOnMap(place) {
    const marker = {
      id: 999,
      latitude: place.latitude,
      longitude: place.longitude,
      iconPath: this.data.Marker3_Activated,
      width: 40,
      height: 40,
      callout: {
        content: place.name,
        display: 'ALWAYS',
        padding: 8,
        borderRadius: 12,
        bgColor: '#ffffff',
      },
    };

    this.setData({
      markers: [marker],
    });

    // 移动地图到该位置
    this.mapCtx = wx.createMapContext('map');
    this.mapCtx.moveToLocation({
      latitude: place.latitude,
      longitude: place.longitude,
    });

    wx.showToast({
      title: `已定位到${place.name}`,
      icon: 'success',
      duration: 2000,
    });
  },

  // 显示路线详细信息
  showRouteDetails() {
    if (this.data.polyline.length === 0) {
      wx.showToast({
        title: '请先规划路线',
        icon: 'none',
        duration: 2000,
      });
      return;
    }

    const distance = (this.data.distance / 1000).toFixed(1);
    const duration = Math.ceil(this.data.duration / 60);
    const details = `路线信息：\n距离：${distance}公里\n预计时间：${duration}分钟\n方式：${this.data.mode === 'walking' ? '步行' : '驾车'}`;

    this.setData({
      routeDetails: details,
      showRouteInfo: true,
    });
  },

  // 切换地图图层
  toggleMapLayers() {
    const layers = ['standard', 'satellite', 'hybrid'];
    const currentIndex = layers.indexOf(this.data.mapLayer);
    const nextIndex = (currentIndex + 1) % layers.length;
    const nextLayer = layers[nextIndex];

    this.setData({
      mapLayer: nextLayer,
    });

    const layerNames = {
      standard: '标准地图',
      satellite: '卫星地图',
      hybrid: '混合地图',
    };

    wx.showToast({
      title: `已切换到${layerNames[nextLayer]}`,
      icon: 'success',
      duration: 1500,
    });
  },

  // 收藏地点
  addToFavorites(place) {
    const favorites = this.data.favoritePlaces;
    const exists = favorites.some(fav => fav.id === place.id);

    if (!exists) {
      favorites.push({
        ...place,
        addTime: new Date().toLocaleString(),
      });

      this.setData({
        favoritePlaces: favorites,
      });

      // 保存到本地存储
      wx.setStorageSync('favoritePlaces', favorites);

      wx.showToast({
        title: '已添加到收藏',
        icon: 'success',
        duration: 1500,
      });
    } else {
      wx.showToast({
        title: '已在收藏列表中',
        icon: 'none',
        duration: 1500,
      });
    }
  },

  // 加载收藏地点
  loadFavoritePlaces() {
    const favorites = wx.getStorageSync('favoritePlaces') || [];
    this.setData({
      favoritePlaces: favorites,
    });
  },

  // 移除收藏地点
  removeFavorite(e) {
    const index = e.currentTarget.dataset.index;
    const favorites = this.data.favoritePlaces;
    favorites.splice(index, 1);

    this.setData({
      favoritePlaces: favorites,
    });

    wx.setStorageSync('favoritePlaces', favorites);

    wx.showToast({
      title: '已移除收藏',
      icon: 'success',
      duration: 1500,
    });
  },

  // 从收藏列表中选择地点
  selectFavoritePlace(e) {
    const place = e.currentTarget.dataset.place;
    this.setData({
      showFavorites: false,
    });

    this.showPlaceOnMap(place);
  },

  // 关闭各种面板
  closePanel() {
    this.setData({
      showSearchPanel: false,
      showRouteInfo: false,
      showFavorites: false,
      searchKeyword: '',
      searchResults: [],
    });
  },
});
