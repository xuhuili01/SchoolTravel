// 预约页面API调用封装
const api = require('../../../utils/api.js');
const auth = require('../../../utils/auth.js');

/**
 * 创建预约
 */
function createBooking(bookingData) {
  return api.post('/booking/create', bookingData);
}

/**
 * 获取预约列表
 */
function getBookingList() {
  return api.get('/booking/list');
}

/**
 * 取消预约
 */
function cancelBooking(id) {
  return api.post(`/booking/${id}/cancel`);
}

/**
 * 获取预约详情
 */
function getBookingDetail(id) {
  return api.get(`/booking/${id}`);
}

/**
 * 获取指定日期的时段余量
 */
function getTimeSlots(date) {
  return api.get('/booking/timeslots', { date: date });
}

module.exports = {
  createBooking,
  getBookingList,
  cancelBooking,
  getBookingDetail,
  getTimeSlots,
};
