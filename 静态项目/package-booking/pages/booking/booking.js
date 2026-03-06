// pages/booking/booking.js
const bookingApi = require('./booking_api.js');
const api = require('../../../utils/api.js');
const auth = require('../../../utils/auth.js');

Page({
  /**
   * 页面的初始数据
   */
  data: {
    // 日期相关
    dateValue: '',
    minDate: '',
    maxDate: '',
    selectedDate: '',

    // 时间段相关
    timeSlots: [],
    selectedTimeSlot: {},

    // 预约人数
    selectedPeople: 1,

    // 用户信息
    userName: '',
    userPhone: '',
    bookingNote: '',

    // 表单状态
    canSubmit: false,

    // 预约记录
    bookingRecords: [],

    // 预约统计
    bookingStats: {
      total: 0,
      pending: 0,
      approved: 0,
      completed: 0,
      canceled: 0,
    },

    // 同步时间
    lastSyncTime: '',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 显示加载状态
    wx.showLoading({
      title: '加载中...',
      mask: true,
    });

    // 使用异步加载优化性能
    this.loadPageData();
  },

  /**
   * 异步加载页面数据
   */
  async loadPageData() {
    try {
      // 并行加载所有数据
      await Promise.all([
        this.initDateRange(),
        this.initTimeSlots(),
        this.loadBookingRecords(),
        this.loadUserInfo(),
      ]);

      // 检查表单有效性
      this.checkFormValidity();

      // 更新预约状态
      this.updateBookingStatuses();
    } catch (error) {
      console.error('页面数据加载失败:', error);
      wx.showToast({
        title: '数据加载失败',
        icon: 'none',
      });
    } finally {
      wx.hideLoading();
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    // 页面初次渲染完成后，预加载资源
    this.preloadResources();
  },

  /**
   * 预加载资源
   */
  preloadResources() {
    // 预加载图片资源
    const imageUrls = ['/images/xiaohui.png', '/images/button/booking.png'];

    imageUrls.forEach(url => {
      if (url) {
        wx.getImageInfo({
          src: url,
          success: () => {
            console.log('图片预加载成功:', url);
          },
          fail: err => {
            console.log('图片预加载失败:', url, err);
          },
        });
      }
    });
  },

  /**
   * 初始化日期范围
   */
  async initDateRange() {
    const now = new Date();
    const minDate = now.toISOString().split('T')[0];
    const maxDate = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

    return new Promise(resolve => {
      this.setData(
        {
          minDate: minDate,
          maxDate: maxDate,
          dateValue: minDate,
        },
        resolve,
      );
    });
  },

  /**
   * 初始化时间段 - 从后端获取动态时段配置
   */
  async initTimeSlots() {
    try {
      // 使用当前选中的日期或默认今天
      const date = this.data.dateValue || this.data.minDate;
      const timeSlots = await bookingApi.getTimeSlots(date);
      
      // 转换后端数据格式
      const formattedSlots = timeSlots.map(slot => ({
        id: slot.id,
        time: slot.timeRange,
        available: slot.available,
        quota: slot.remaining, // 后端返回的是剩余名额
        capacity: slot.capacity,
        sortOrder: slot.sortOrder,
      }));

      this.setData({
        timeSlots: formattedSlots,
      });
    } catch (error) {
      console.error('获取时段数据失败:', error);
      // 失败时显示空时段，不展示硬编码数据
      this.setData({
        timeSlots: [],
      });
      wx.showToast({
        title: '时段加载失败',
        icon: 'none',
      });
    }
  },

  /**
   * 日期选择变化
   */
  async onDateChange(e) {
    const date = e.detail.value;
    this.setData({
      dateValue: date,
      selectedDate: date,
    });

    // 重置已选择的时间段
    this.setData({
      selectedTimeSlot: {},
    });

    // 重新获取该日期的时段余量
    await this.initTimeSlots();

    // 检查表单有效性
    this.checkFormValidity();
  },

  /**
   * 时间段选择
   */
  onTimeSlotSelect(e) {
    const { id, time, available, quota } = e.currentTarget.dataset;

    if (!available) {
      wx.showToast({
        title: '该时间段已满',
        icon: 'none',
      });
      return;
    }

    this.setData({
      selectedTimeSlot: {
        id: id,
        time: time,
        quota: quota,
      },
    });

    // 检查表单有效性
    this.checkFormValidity();
  },

  /**
   * 减少预约人数
   */
  onPeopleDecrease() {
    if (this.data.selectedPeople > 1) {
      this.setData({
        selectedPeople: this.data.selectedPeople - 1,
      });
    }
  },

  /**
   * 增加预约人数
   */
  onPeopleIncrease() {
    if (this.data.selectedPeople < 5) {
      this.setData({
        selectedPeople: this.data.selectedPeople + 1,
      });
    }
  },

  /**
   * 姓名输入
   */
  onNameInput(e) {
    this.setData({
      userName: e.detail.value,
    });

    // 保存用户信息
    wx.setStorageSync('userName', e.detail.value);

    // 检查表单有效性
    this.checkFormValidity();
  },

  /**
   * 联系电话输入
   */
  onPhoneInput(e) {
    this.setData({
      userPhone: e.detail.value,
    });

    // 保存用户信息
    wx.setStorageSync('userPhone', e.detail.value);

    // 检查表单有效性
    this.checkFormValidity();
  },

  /**
   * 备注输入
   */
  onNoteInput(e) {
    this.setData({
      bookingNote: e.detail.value,
    });
  },

  /**
   * 检查表单有效性
   */
  checkFormValidity() {
    const { selectedDate, selectedTimeSlot, userName, userPhone } = this.data;

    // 简化表单验证逻辑，减少计算量
    let isValid = true;
    const errors = [];

    if (!selectedDate) {
      isValid = false;
      errors.push('请选择预约日期');
    }

    if (!selectedTimeSlot || !selectedTimeSlot.id) {
      isValid = false;
      errors.push('请选择预约时间段');
    }

    if (!userName || userName.trim().length < 2) {
      isValid = false;
      errors.push('请输入正确的姓名');
    }

    if (!userPhone || !/^1[3-9]\d{9}$/.test(userPhone)) {
      isValid = false;
      errors.push('请输入正确的手机号码');
    }

    // 检查预约日期是否有效（不能是今天之前）
    if (selectedDate) {
      const selected = new Date(selectedDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      if (selected < today) {
        isValid = false;
        errors.push('预约日期不能早于今天');
      }
    }

    this.setData({
      canSubmit: isValid,
      formErrors: errors,
    });

    return isValid;
  },

  /**
   * 显示表单错误信息
   */
  showFormErrors() {
    const { formErrors } = this.data;

    if (formErrors && formErrors.length > 0) {
      const errorMessage = formErrors.join('\n');
      wx.showToast({
        title: formErrors[0], // 显示第一个错误
        icon: 'none',
        duration: 2000,
      });
    }
  },

  /**
   * 提交预约
   */
  submitBooking() {
    // 先检查表单有效性
    if (!this.checkFormValidity()) {
      this.showFormErrors();
      return;
    }

    // 检查是否已选择时间段
    if (Object.keys(this.data.selectedTimeSlot).length === 0) {
      wx.showToast({
        title: '请选择预约时间段',
        icon: 'none',
      });
      return;
    }

    // 检查时间段是否还有足够名额
    if (this.data.selectedTimeSlot.quota < this.data.selectedPeople) {
      wx.showToast({
        title: '该时间段名额不足',
        icon: 'none',
      });
      return;
    }

    // 检查是否已有相同时间的预约
    const existingBooking = this.data.bookingRecords.find(
      record =>
        record.date === this.data.selectedDate &&
        record.time === this.data.selectedTimeSlot.time &&
        record.status !== '已取消',
    );

    if (existingBooking) {
      wx.showModal({
        title: '预约提醒',
        content: '您在该时间段已有预约，是否继续提交新预约？',
        success: res => {
          if (res.confirm) {
            this.proceedWithBooking();
          }
        },
      });
    } else {
      this.proceedWithBooking();
    }
  },

  /**
   * 执行预约提交
   */
  async proceedWithBooking() {
    // 显示加载状态
    wx.showLoading({
      title: '提交预约中...',
      mask: true,
    });

    try {
      // 检查登录状态
      if (!auth.checkLogin()) {
        wx.hideLoading();
        wx.showModal({
          title: '需要登录',
          content: '预约功能需要登录，请先完成登录',
          showCancel: false,
          confirmText: '知道了',
        });
        return;
      }

      // 准备API数据
      const bookingData = {
        date: this.data.selectedDate,
        timeSlot: this.data.selectedTimeSlot.time,
        peopleCount: this.data.selectedPeople,
        name: this.data.userName,
        phone: this.data.userPhone,
        note: this.data.bookingNote || '',
      };

      // 尝试通过API提交
      try {
        const result = await bookingApi.createBooking(bookingData);

        // 创建本地预约记录（用于显示）
        const bookingRecord = {
          id: result.id || result.bookingId || Date.now(),
          date: result.date || this.data.selectedDate,
          time: result.timeSlot || this.data.selectedTimeSlot.time,
          people: result.peopleCount || this.data.selectedPeople,
          userName: result.name || this.data.userName,
          userPhone: result.phone || this.data.userPhone,
          note: result.note || this.data.bookingNote || '',
          status: this.mapApiStatusToLocal(result.status),
          createTime: result.createTime || new Date().toLocaleString(),
          bookingCode: result.bookingCode || result.code || this.generateBookingCode(),
        };

        // 更新预约记录列表
        let bookingRecords = this.data.bookingRecords;
        bookingRecords.unshift(bookingRecord);

        // 保存到本地存储
        wx.setStorageSync('bookingRecords', bookingRecords);

        // 重置表单
        this.resetForm();

        // 隐藏加载状态
        wx.hideLoading();

        // 显示成功提示
        wx.showToast({
          title: '预约提交成功',
          icon: 'success',
          duration: 2000,
        });

        // 更新本地数据
        this.setData({
          bookingRecords: bookingRecords,
          bookingStats: this.getBookingStatistics(),
        });

        // 重新获取时段余量（刷新剩余名额）
        this.initTimeSlots();

        // 可选：发送预约成功通知
        this.sendBookingNotification(bookingRecord);
      } catch (apiError) {
        console.error('API提交失败:', apiError);
        wx.hideLoading();
        wx.showToast({
          title: apiError.message || '预约失败，请重试',
          icon: 'none',
        });
      }
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '预约提交失败，请重试',
        icon: 'none',
      });
      console.error('预约提交失败:', error);
    }
  },

  /**
   * 生成预约编号
   */
  generateBookingCode() {
    const date = new Date();
    const dateStr =
      date.getFullYear().toString().slice(2) +
      (date.getMonth() + 1).toString().padStart(2, '0') +
      date.getDate().toString().padStart(2, '0');
    const randomStr = Math.random().toString(36).substr(2, 4).toUpperCase();
    return `YY${dateStr}${randomStr}`;
  },

  /**
   * 发送预约通知
   */
  sendBookingNotification(bookingRecord) {
    // 这里可以集成微信订阅消息或其他通知服务
    console.log('预约成功通知:', bookingRecord);
  },

  /**
   * 更新预约状态
   */
  updateBookingStatuses() {
    const bookingRecords = this.data.bookingRecords;
    const now = new Date();
    let hasUpdates = false;

    const updatedRecords = bookingRecords.map(record => {
      // 跳过已取消和已完成的记录
      if (record.status === '已取消' || record.status === '已完成') {
        return record;
      }

      // 检查是否过期（预约日期已过）
      const bookingDate = new Date(record.date);
      bookingDate.setHours(23, 59, 59, 999); // 设置为当天结束时间

      if (bookingDate < now) {
        // 预约日期已过，标记为已完成
        hasUpdates = true;
        return {
          ...record,
          status: '已完成',
        };
      }

      // 检查是否需要自动审核（预约日期在3天后）
      const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      if (record.status === '待审核' && bookingDate <= threeDaysLater) {
        // 自动审核通过临近的预约
        hasUpdates = true;
        return {
          ...record,
          status: '已通过',
        };
      }

      return record;
    });

    // 如果有更新，保存到本地存储
    if (hasUpdates) {
      wx.setStorageSync('bookingRecords', updatedRecords);
      this.setData({
        bookingRecords: updatedRecords,
      });
    }

    // 更新统计信息
    const stats = this.getBookingStatistics();
    this.setData({
      bookingStats: stats,
    });

    // 更新同步时间
    const lastSyncTime = wx.getStorageSync('lastSyncTime');
    if (lastSyncTime) {
      this.setData({
        lastSyncTime: new Date(lastSyncTime).toLocaleString(),
      });
    }
  },

  /**
   * 获取预约统计信息
   */
  getBookingStatistics() {
    const bookingRecords = this.data.bookingRecords;

    const stats = {
      total: bookingRecords.length,
      pending: 0,
      approved: 0,
      completed: 0,
      canceled: 0,
    };

    bookingRecords.forEach(record => {
      switch (record.status) {
        case '待审核':
          stats.pending++;
          break;
        case '已通过':
          stats.approved++;
          break;
        case '已完成':
          stats.completed++;
          break;
        case '已取消':
          stats.canceled++;
          break;
      }
    });

    return stats;
  },

  /**
   * 重置表单
   */
  resetForm() {
    this.setData({
      selectedDate: '',
      selectedTimeSlot: {},
      selectedPeople: 1,
      bookingNote: '',
      canSubmit: false,
    });
  },

  /**
   * 加载预约记录
   */
  async loadBookingRecords() {
    try {
      // 检查登录状态
      if (!auth.checkLogin()) {
        console.log('用户未登录，使用本地存储数据');
        return this.loadBookingRecordsFromLocal();
      }

      // 尝试从API获取数据
      try {
        const bookingRecords = await bookingApi.getBookingList();

        // 转换API数据格式（如果需要）
        const validRecords = Array.isArray(bookingRecords)
          ? bookingRecords.map(record => ({
              id: record.id || record.bookingId,
              date: record.date || record.bookingDate,
              time: record.time || record.timeSlot,
              people: record.people || record.peopleCount,
              userName: record.userName || record.name,
              userPhone: record.userPhone || record.phone,
              note: record.note || record.remark || '',
              status: this.mapApiStatusToLocal(record.status),
              createTime: record.createTime || record.createdAt,
              bookingCode: record.bookingCode || record.code,
            }))
          : [];

        // 保存到本地存储作为备份
        wx.setStorageSync('bookingRecords', validRecords);
        wx.setStorageSync('lastSyncTime', new Date().toISOString());

        return new Promise(resolve => {
          this.setData(
            {
              bookingRecords: validRecords,
              bookingStats: this.calculateBookingStats(validRecords),
              lastSyncTime: this.getLastSyncTime(),
            },
            resolve,
          );
        });
      } catch (apiError) {
        console.error('API加载失败，使用本地存储:', apiError);
        return this.loadBookingRecordsFromLocal();
      }
    } catch (error) {
      console.error('加载预约记录失败:', error);
      return this.loadBookingRecordsFromLocal();
    }
  },

  /**
   * 从本地存储加载预约记录
   */
  loadBookingRecordsFromLocal() {
    const bookingRecords = wx.getStorageSync('bookingRecords') || [];
    const validRecords = bookingRecords.filter(
      record =>
        record &&
        typeof record === 'object' &&
        record.id &&
        record.date &&
        record.time &&
        record.status,
    );

    return new Promise(resolve => {
      this.setData(
        {
          bookingRecords: validRecords,
          bookingStats: this.calculateBookingStats(validRecords),
          lastSyncTime: this.getLastSyncTime(),
        },
        resolve,
      );
    });
  },

  /**
   * 映射API状态到本地状态
   */
  mapApiStatusToLocal(apiStatus) {
    const statusMap = {
      PENDING: '待审核',
      APPROVED: '已通过',
      COMPLETED: '已完成',
      CANCELED: '已取消',
    };
    return statusMap[apiStatus] || apiStatus || '待审核';
  },

  /**
   * 映射本地状态到API状态
   */
  mapLocalStatusToApi(localStatus) {
    const statusMap = {
      待审核: 'PENDING',
      已通过: 'APPROVED',
      已完成: 'COMPLETED',
      已取消: 'CANCELED',
    };
    return statusMap[localStatus] || 'PENDING';
  },

  /**
   * 计算预约统计信息（优化版本）
   */
  calculateBookingStats(records) {
    const stats = {
      total: records.length,
      pending: 0,
      approved: 0,
      completed: 0,
      canceled: 0,
    };

    // 使用更高效的循环方式
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      switch (record.status) {
        case '待审核':
          stats.pending++;
          break;
        case '已通过':
          stats.approved++;
          break;
        case '已完成':
          stats.completed++;
          break;
        case '已取消':
          stats.canceled++;
          break;
      }
    }

    return stats;
  },

  /**
   * 获取最后同步时间
   */
  getLastSyncTime() {
    const lastSyncTime = wx.getStorageSync('lastSyncTime');
    return lastSyncTime ? new Date(lastSyncTime).toLocaleString() : '';
  },

  /**
   * 加载用户信息
   */
  loadUserInfo() {
    const userName = wx.getStorageSync('userName') || '';
    const userPhone = wx.getStorageSync('userPhone') || '';

    this.setData({
      userName: userName,
      userPhone: userPhone,
    });
  },

  /**
   * 查看预约详情
   */
  viewBookingDetail(e) {
    const bookingId = e.currentTarget.dataset.id;
    const bookingRecord = this.data.bookingRecords.find(record => record.id === bookingId);

    if (bookingRecord) {
      wx.showModal({
        title: '预约详情',
        content: `\n日期：${bookingRecord.date}\n时间：${bookingRecord.time}\n人数：${bookingRecord.people}人\n预约人：${bookingRecord.userName}\n电话：${bookingRecord.userPhone}\n${bookingRecord.note ? `备注：${bookingRecord.note}\n` : ''}状态：${bookingRecord.status}`,
        showCancel: false,
      });
    }
  },

  /**
   * 取消预约
   */
  cancelBooking(e) {
    const bookingId = e.currentTarget.dataset.id;
    const bookingRecord = this.data.bookingRecords.find(record => record.id === bookingId);

    if (!bookingRecord) {
      wx.showToast({
        title: '预约记录不存在',
        icon: 'none',
      });
      return;
    }

    // 检查是否可以取消（只能取消待审核的预约）
    if (bookingRecord.status !== '待审核') {
      wx.showToast({
        title: '当前状态无法取消',
        icon: 'none',
      });
      return;
    }

    // 检查是否在可取消时间内（提前24小时）
    const bookingDateTime = new Date(`${bookingRecord.date} ${bookingRecord.time.split('-')[0]}`);
    const now = new Date();
    const hoursUntilBooking = (bookingDateTime - now) / (1000 * 60 * 60);

    if (hoursUntilBooking < 24) {
      wx.showModal({
        title: '取消提醒',
        content: '距离预约时间不足24小时，取消可能会影响您的信用记录，是否继续？',
        success: res => {
          if (res.confirm) {
            this.performCancelBooking(bookingId, bookingRecord);
          }
        },
      });
    } else {
      wx.showModal({
        title: '取消预约',
        content: '确定要取消此预约吗？',
        success: res => {
          if (res.confirm) {
            this.performCancelBooking(bookingId, bookingRecord);
          }
        },
      });
    }
  },

  /**
   * 执行取消预约操作
   */
  async performCancelBooking(bookingId, bookingRecord) {
    wx.showLoading({
      title: '取消中...',
      mask: true,
    });

    try {
      // 检查登录状态
      if (auth.checkLogin()) {
        // 尝试通过API取消
        try {
          await bookingApi.cancelBooking(bookingId);
          console.log('API取消成功');
        } catch (apiError) {
          console.error('API取消失败，使用本地存储:', apiError);
        }
      }

      // 更新预约记录状态（无论API是否成功，都更新本地）
      const newBookingRecords = this.data.bookingRecords.map(record => {
        if (record.id === bookingId) {
          return {
            ...record,
            status: '已取消',
            cancelTime: new Date().toLocaleString(),
          };
        }
        return record;
      });

      // 保存到本地存储
      wx.setStorageSync('bookingRecords', newBookingRecords);

      // 更新页面数据
      this.setData({
        bookingRecords: newBookingRecords,
        bookingStats: this.getBookingStatistics(),
      });

      wx.hideLoading();

      // 显示成功提示
      wx.showToast({
        title: '预约已取消',
        icon: 'success',
      });

      // 重新获取时段余量（刷新剩余名额）
      this.initTimeSlots();
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '取消失败，请重试',
        icon: 'none',
      });
      console.error('取消预约失败:', error);
    }
  },

  /**
   * 生成电子凭证
   */
  generateCertificate(e) {
    const bookingId = e.currentTarget.dataset.id;
    const bookingRecord = this.data.bookingRecords.find(record => record.id === bookingId);

    if (!bookingRecord) {
      wx.showToast({
        title: '预约记录不存在',
        icon: 'none',
      });
      return;
    }

    // 检查预约状态
    if (bookingRecord.status !== '已通过' && bookingRecord.status !== '已完成') {
      wx.showToast({
        title: '当前状态无法生成凭证',
        icon: 'none',
      });
      return;
    }

    try {
      // 生成二维码数据
      const qrCodeData = this.generateQRCodeData(bookingRecord);

      // 显示凭证内容
      wx.showModal({
        title: '电子入园凭证',
        content: this.generateCertificateContent(bookingRecord, qrCodeData),
        showCancel: false,
        confirmText: '保存凭证',
      });
    } catch (error) {
      wx.showToast({
        title: '生成凭证失败',
        icon: 'none',
      });
      console.error('生成凭证失败:', error);
    }
  },

  /**
   * 生成二维码数据
   */
  generateQRCodeData(bookingRecord) {
    // 模拟二维码数据生成
    return {
      bookingId: bookingRecord.id,
      bookingCode: bookingRecord.bookingCode,
      date: bookingRecord.date,
      time: bookingRecord.time,
      people: bookingRecord.people,
      timestamp: Date.now(),
    };
  },

  /**
   * 生成凭证内容
   */
  generateCertificateContent(bookingRecord, qrCodeData) {
    const currentTime = new Date().toLocaleString();
    const validTime = this.getValidTimeRange(bookingRecord);

    return `\n🏫 校园智慧导览系统\n📱 电子入园凭证\n\n━━━━━━━━━━━━━━━━━━\n\n📅 预约日期：${bookingRecord.date}\n⏰ 预约时间：${bookingRecord.time}\n👤 预约人：${bookingRecord.userName}\n📞 联系电话：${bookingRecord.userPhone}\n👥 入园人数：${bookingRecord.people}人\n\n🆔 凭证编号：${bookingRecord.bookingCode}\n📋 预约编号：${bookingRecord.id}\n\n━━━━━━━━━━━━━━━━━━\n\n⏱️ 有效时间：${validTime}\n🎫 凭证状态：${bookingRecord.status}\n\n💡 入园须知：\n1. 请携带有效身份证件\n2. 提前15分钟到达指定入口\n3. 出示此电子凭证供工作人员核验\n4. 凭证仅限当日当次使用\n5. 请遵守校园参观规定\n\n📱 二维码凭证：\n${JSON.stringify(qrCodeData, null, 2)}\n\n━━━━━━━━━━━━━━━━━━\n\n生成时间：${currentTime}\n⚠️ 注意：请截图保存此凭证`;
  },

  /**
   * 获取有效时间范围
   */
  getValidTimeRange(bookingRecord) {
    const [startTime, endTime] = bookingRecord.time.split('-');
    const date = bookingRecord.date;
    return `${date} ${startTime} - ${endTime}`;
  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {
    // 显示刷新动画
    wx.showNavigationBarLoading();

    // 重新加载数据
    this.loadPageData().then(() => {
      // 备份数据
      this.backupBookingData();

      // 获取统计信息
      const stats = this.getBookingStatistics();
      console.log('预约统计:', stats);

      // 直接停止刷新动画，优化性能
      wx.hideNavigationBarLoading();
      wx.stopPullDownRefresh();

      wx.showToast({
        title: '数据已同步',
        icon: 'success',
        duration: 1000,
      });
    });
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {
    // 可以在这里实现加载更多预约记录的功能
    console.log('触底事件触发');
  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {
    return {
      title: '校园智能预约系统',
      path: '/pages/booking/booking',
      imageUrl: '/images/xiaohui.png',
    };
  },

  /**
   * 返回首页
   */
  backToHome() {
    wx.navigateBack({
      delta: 1,
      fail: function () {
        // 如果无法返回，则直接跳转到首页
        wx.switchTab({
          url: '/pages/home/home',
        });
      },
    });
  },
});
