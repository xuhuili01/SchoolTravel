/* data/school.js */
// 学校相关
module.exports = {
  // 学校公众号二维码
  guanwei: [
    {
      // 显示名
      name: '学校',
      // 显示图标
      icon: '/images/school_icon.png',
      // 二维码图片链接
      img: 'https://cdnjson.com/images/2023/04/30/guanwei.png',
    },
    {
      name: '图书馆',
      icon: '/images/book.png',
      img: 'https://s1.imagehub.cc/images/2024/02/07/a9e42b78adace1b3f93484530613c84c.png',
    },
    {
      name: '财务处',
      icon: '/images/new.png',
      img: 'https://s1.imagehub.cc/images/2024/02/07/8e8dae8b402c4c4ed236d7fbe4a9d913.png',
    },
  ],

  // 学校小程序AppID
  AppID: [
    {
      // 显示名
      name: '招生',
      // 显示图标
      icon: '/images/magazine.png',
      // 小程序id
      appId: 'wx0a954435bd49aca4',
    },
  ],

  // 学校信息
  school_information: {
    // 学校全称
    school_name_full: '湖北经济学院',
    // 学校英文名
    school_name_English_full: 'Hubei University of Economics',
    // 校规校训
    motto: '厚德博学 经世济民',
    // 学校荣誉
    honor: '湖北省属重点建设高校',
    // 建校时间
    build_time: 2002,
    // 办校类型
    school_type: '公办',
    // 院校类型
    institution_type: '财经类',
    // 学校所在地
    location: '湖北武汉・藏龙岛',
    // 学校简介
    text: '湖北经济学院（Hubei University of Economics 代码：11600）是一所以经济学、管理学为主干，法学、文学、理学、工学、艺术学等学科协调发展的省属全日制普通本科高等学校。学校前身可追溯至1948年成立的江汉公学，2002年经教育部批准，由湖北商业高等专科学校、武汉金融高等专科学校、湖北省计划管理干部学院合并组建而成。',
  },

  // 校园指南
  school_guide: [
    {
      title: '湖北经济学院校园导航',
      content:
        '湖北经济学院位于武汉市江夏区藏龙岛，校园环境优美，设施完善。本小程序为师生提供校园导览、文化展示、互动体验和预约服务等全方位服务。\n\n因现有资料有限等原因，本小程序可能会存在部分信息不完整的情况，请以实际情况为准。',
      imageList: ['https://cdnjson.com/images/2024/02/19/erqi3dbb1a5741ffb0a2.png'],
      keywords: ['介绍'],
    },
    {
      title: '作息时间表',
      content:
        '上午：8:00-12:00\n下午：14:00-17:30\n晚上：19:00-21:30\n\n仅供参考，以学校官方通知为准。',
      imageList: ['https://cdnjson.com/images/2024/02/19/timeed2d90dbe7844894.png'],
      keywords: ['上课时间表'],
    },
    {
      title: '图书馆阅览室',
      content:
        '开放时间：周一至周日 8:00-22:00\n借阅规则：本科生可借10本，借期30天\n电子资源：可通过校园网访问各类数据库\n\n温馨提示：请保持安静，爱护图书。',
      imageList: ['https://cdnjson.com/images/2024/02/19/library06288b79afe77fb0.png'],
      keywords: [],
    },
    {
      title: '快递服务',
      content:
        '营业时间：9:00-19:00\n收发地址：湖北省武汉市江夏区藏龙岛开发区杨桥湖大道8号湖北经济学院\n\n校内快递点：菜鸟驿站（学生公寓区）\n可收发：顺丰、中通、圆通、申通、韵达、京东等\n\n温馨提示：请及时取件，注意保管个人信息。',
      imageList: ['https://cdnjson.com/images/2024/02/19/express7984a70fc3d279c5.png'],
      keywords: ['菜鸟驿站'],
    },
    {
      title: '教务处',
      content:
        '地址：行政楼3层\n服务时间：周一至周五（法定节假日除外）\n上午8:30-11:30\n下午14:00-16:30\n\n主要业务：学籍管理、成绩查询、课程安排、考试管理等。',
      imageList: [],
      keywords: ['行政'],
    },
    {
      title: '校园餐饮',
      content:
        '第一食堂：位于学生公寓区，提供各类中式快餐\n第二食堂：位于教学区，特色小吃丰富\n第三食堂：教工食堂，也对学生开放\n\n营业时间：早餐6:30-9:00，午餐11:00-13:00，晚餐17:00-19:00\n\n支持校园卡、微信、支付宝支付。',
      imageList: ['https://cdnjson.com/images/2024/02/19/food5841dcc2fdf0b01e.jpg'],
      keywords: [],
    },
    {
      title: '交通出行',
      content:
        '公交线路：\n① 758路：可直达光谷广场、街道口等商圈\n② 755路：连接藏龙岛与市区主要区域\n③ 718路：覆盖大学城周边\n\n地铁：最近地铁站为2号线藏龙东街站\n\n共享单车：校园内设有多个共享单车停放点\n\n温馨提示：出行请提前规划路线，注意安全。',
      imageList: ['https://cdnjson.com/images/2024/02/19/busstation767a09d4b027eca8.png'],
      keywords: [],
    },
    {
      title: '警务与保卫',
      content:
        '24小时值班电话：027-8197XXXX\n地点：校园警务室（东门附近）\n\n主要职责：校园安全巡逻、突发事件处理、治安管理等。',
      imageList: ['https://cdnjson.com/images/2024/02/19/police9bd428e44f8b1f07.png'],
      keywords: ['保卫处', '保安'],
    },
    {
      title: '医疗服务',
      content:
        '校医院地址：校园西北角\n门诊时间：周一至周五 8:00-17:00\n急诊服务：24小时值班\n\n联系电话：027-8197XXXX\n\n温馨提示：重大疾病请及时转诊至校外医院。',
      imageList: ['https://cdnjson.com/images/2023/02/26/student_weisheng.jpg'],
      keywords: ['医院医生看病', '医务室'],
    },
    {
      title: '宿舍管理',
      content:
        '门禁时间：6:00-23:30\n用电安全：禁止使用大功率电器\n卫生要求：保持宿舍整洁，定期检查\n\n温馨提示：遵守宿舍管理规定，共建文明宿舍。',
      imageList: [],
      keywords: ['关门时间'],
    },
    {
      title: '水电服务',
      content:
        '电费充值：可通过校园一卡通在线充值\n水费：包含在住宿费中\n热水供应：6:00-8:00，12:00-14:00，18:00-23:00\n\n报修方式：通过宿舍管理员或线上报修系统。',
      imageList: [],
      keywords: ['用电'],
    },
    {
      title: '网络服务',
      content:
        '校园网：覆盖全校教学区、宿舍区\n办理方式：凭学生证到网络中心办理\n资费标准：详见网络中心公告\n\n技术支持：网络中心值班电话027-8197XXXX。',
      imageList: ['https://cdnjson.com/images/2024/02/26/showerad28421408a41f04.png'],
      keywords: ['网络'],
    },
    {
      title: '金融服务',
      content:
        '校园内设有：\n① 中国银行ATM机（行政楼旁）\n② 建设银行ATM机（学生公寓区）\n③ 邮政储蓄服务点（商业街）\n\n温馨提示：注意保管银行卡和密码，防范电信诈骗。',
      imageList: ['https://cdnjson.com/images/2024/02/26/Vending_Machine60fd713c293f5e70.png'],
      keywords: ['银行'],
    },
    {
      title: '文体活动',
      content:
        '体育馆：提供篮球、羽毛球、乒乓球等场地\n运动场：标准田径场，免费开放\n学生活动中心：各类社团活动场所\n\n开放时间：6:00-22:00（具体以各场馆公告为准）。',
      imageList: ['https://cdnjson.com/images/2024/02/26/repairc22c2a9ad8eea3f5.png'],
      keywords: ['体育'],
    },
  ],
};
