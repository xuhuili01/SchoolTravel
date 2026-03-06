/* data/interaction.js */
// 互动体验相关数据
module.exports = {
  // 积分规则
  points_rules: [
    {
      id: 1,
      action: '每日签到',
      points: 10,
      icon: '📅',
      desc: '每天首次打开小程序即可获得',
    },
    {
      id: 2,
      action: '发布游记',
      points: 50,
      icon: '✍️',
      desc: '发布一篇图文游记',
    },
    {
      id: 3,
      action: '发布视频',
      points: 80,
      icon: '🎬',
      desc: '发布一段校园视频',
    },
    {
      id: 4,
      action: '分享内容',
      points: 20,
      icon: '📤',
      desc: '分享内容到微信',
    },
    {
      id: 5,
      action: '评论互动',
      points: 5,
      icon: '💬',
      desc: '评论他人内容',
    },
    {
      id: 6,
      action: '点赞内容',
      points: 2,
      icon: '👍',
      desc: '点赞他人内容',
    },
  ],

  // 积分兑换
  points_rewards: [
    {
      id: 1,
      name: '校园纪念品',
      points: 500,
      img: '/images/zhixie_up.jpg',
      desc: '精美校园纪念品一份',
      stock: 10,
    },
    {
      id: 2,
      name: '专属头像框',
      points: 300,
      img: '/images/zhixie_up.jpg',
      desc: '限时专属头像框',
      stock: 999,
    },
    {
      id: 3,
      name: '优先预约权',
      points: 200,
      img: '/images/zhixie_up.jpg',
      desc: '优先预约校园活动',
      stock: 999,
    },
    {
      id: 4,
      name: '图书馆借阅特权',
      points: 400,
      img: '/images/zhixie_up.jpg',
      desc: '延长借阅期限至30天',
      stock: 50,
    },
    {
      id: 5,
      name: '自习室优先使用权',
      points: 250,
      img: '/images/zhixie_up.jpg',
      desc: '优先使用自习室座位',
      stock: 100,
    },
    {
      id: 6,
      name: '校园活动VIP门票',
      points: 600,
      img: '/images/zhixie_up.jpg',
      desc: '校园大型活动VIP门票',
      stock: 20,
    },
    {
      id: 7,
      name: '校园餐厅优惠券',
      points: 150,
      img: '/images/zhixie_up.jpg',
      desc: '校园餐厅8折优惠券',
      stock: 200,
    },
    {
      id: 8,
      name: '体育场馆免费券',
      points: 180,
      img: '/images/zhixie_up.jpg',
      desc: '免费使用体育场馆2小时',
      stock: 80,
    },
  ],
};
