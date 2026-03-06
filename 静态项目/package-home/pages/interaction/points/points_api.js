// 积分页面API调用封装
const api = require('../../../../utils/api.js');
const auth = require('../../../../utils/auth.js');

/**
 * 每日签到
 */
function signIn() {
  return api.post('/points/sign-in');
}

/**
 * 获取积分总数
 */
function getTotalPoints() {
  return api.get('/points/total');
}

/**
 * 获取积分记录
 */
function getPointsRecords() {
  return api.get('/points/records');
}

/**
 * 获取奖励列表
 */
function getRewards() {
  return api.get('/points/rewards');
}

/**
 * 兑换奖励
 */
function exchangeReward(rewardId) {
  return api.post('/points/exchange', null, {
    rewardId: rewardId,
  });
}

/**
 * 获取兑换记录
 */
function getExchangeRecords() {
  return api.get('/points/exchange/records');
}

module.exports = {
  signIn,
  getTotalPoints,
  getPointsRecords,
  getRewards,
  exchangeReward,
  getExchangeRecords,
};
