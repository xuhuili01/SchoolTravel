package com.campus.guide.service;

import com.campus.guide.common.Constants;
import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.entity.Booking;
import com.campus.guide.mapper.BookingMapper;
import com.github.pagehelper.PageHelper;
import com.github.pagehelper.PageInfo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.Set;

@Service
public class AdminBookingService {

    private final BookingMapper bookingMapper;

    private static final Set<String> BOOKING_STATUSES = Set.of(
            Constants.BOOKING_STATUS_PENDING,
            Constants.BOOKING_STATUS_APPROVED,
            Constants.BOOKING_STATUS_COMPLETED,
            Constants.BOOKING_STATUS_CANCELED
    );

    public AdminBookingService(BookingMapper bookingMapper) {
        this.bookingMapper = bookingMapper;
    }

    public PageInfo<Booking> list(String status, LocalDate date, int page, int size) {
        PageHelper.startPage(page, size);
        List<Booking> list = bookingMapper.selectByCondition(status, date);
        return new PageInfo<>(list);
    }

    public Booking getById(Long id) {
        Booking booking = bookingMapper.selectById(id);
        if (booking == null) {
            throw new BusinessException(404, "预约不存在");
        }
        return booking;
    }

    @Transactional
    public void updateStatus(Long id, String status) {
        Booking booking = getById(id);

        if (status == null || status.isBlank() || !BOOKING_STATUSES.contains(status)) {
            throw new BusinessException(400, "非法状态值");
        }

        String current = booking.getStatus();
        if (Constants.BOOKING_STATUS_PENDING.equals(current)) {
            if (!Constants.BOOKING_STATUS_APPROVED.equals(status) && !Constants.BOOKING_STATUS_CANCELED.equals(status)) {
                throw new BusinessException(400, "待审核预约只能设置为已通过/已取消");
            }
        } else if (Constants.BOOKING_STATUS_APPROVED.equals(current)) {
            if (!Constants.BOOKING_STATUS_COMPLETED.equals(status) && !Constants.BOOKING_STATUS_CANCELED.equals(status)) {
                throw new BusinessException(400, "已通过预约只能设置为已完成/已取消");
            }
        } else {
            throw new BusinessException(400, "当前状态不允许修改");
        }

        booking.setStatus(status);
        bookingMapper.update(booking);
    }
}
