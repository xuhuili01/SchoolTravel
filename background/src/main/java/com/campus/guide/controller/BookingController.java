package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.dto.BookingDTO;
import com.campus.guide.dto.TimeSlotAvailabilityDTO;
import com.campus.guide.entity.Booking;
import com.campus.guide.service.BookingService;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@Slf4j
@RestController
@RequestMapping("/booking")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping("/create")
    public Result<Booking> createBooking(@RequestHeader(value = "userId", required = false) Long userId, 
                                         @Valid @RequestBody BookingDTO bookingDTO) {
        requireLogin(userId);
        Booking booking = new Booking();
        BeanUtils.copyProperties(bookingDTO, booking);
        booking.setUserId(userId);
        Booking result = bookingService.createBooking(booking);
        return Result.success("预约成功", result);
    }

    @GetMapping("/list")
    public Result<List<Booking>> getBookings(@RequestHeader(value = "userId", required = false) Long userId) {
        requireLogin(userId);
        List<Booking> bookings = bookingService.getBookingsByUserId(userId);
        return Result.success(bookings);
    }

    @GetMapping("/{id}")
    public Result<Booking> getBooking(@RequestHeader(value = "userId", required = false) Long userId, @PathVariable Long id) {
        requireLogin(userId);
        Booking booking = bookingService.getBookingById(userId, id);
        return Result.success(booking);
    }

    @PostMapping("/{id}/cancel")
    public Result<?> cancelBooking(@RequestHeader(value = "userId", required = false) Long userId, @PathVariable Long id) {
        requireLogin(userId);
        bookingService.cancelBooking(userId, id);
        return Result.success("取消成功");
    }

    @PostMapping("/{id}/status")
    public Result<?> updateStatus(
            @RequestHeader(value = "X-Admin-Key", required = false) String adminKey,
            @PathVariable Long id,
            @RequestParam String status
    ) {
        bookingService.updateBookingStatus(adminKey, id, status);
        return Result.success("状态更新成功");
    }

    /**
     * 获取指定日期的时段余量
     */
    @GetMapping("/timeslots")
    public Result<List<TimeSlotAvailabilityDTO>> getTimeSlots(
            @RequestParam(required = false) String date) {
        LocalDate queryDate = date != null ? LocalDate.parse(date) : LocalDate.now();
        List<TimeSlotAvailabilityDTO> timeSlots = bookingService.getTimeSlotAvailability(queryDate);
        return Result.success(timeSlots);
    }

    private void requireLogin(Long userId) {
        if (userId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}

