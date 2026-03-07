package com.campus.guide.controller;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.common.Result;
import com.campus.guide.entity.Booking;
import com.campus.guide.service.AdminBookingService;
import com.github.pagehelper.PageInfo;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;

@RestController
@RequestMapping("/admin/booking")
public class AdminBookingController {

    private final AdminBookingService adminBookingService;

    public AdminBookingController(AdminBookingService adminBookingService) {
        this.adminBookingService = adminBookingService;
    }

    @GetMapping("/list")
    public Result<PageInfo<Booking>> list(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String date,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        LocalDate queryDate = date != null && !date.isBlank() ? LocalDate.parse(date) : null;
        PageInfo<Booking> result = adminBookingService.list(status, queryDate, page, size);
        return Result.success(result);
    }

    @GetMapping("/{id}")
    public Result<Booking> detail(@PathVariable Long id) {
        Booking booking = adminBookingService.getById(id);
        return Result.success(booking);
    }

    @PostMapping("/{id}/status")
    public Result<?> updateStatus(
            @RequestHeader(value = "adminId", required = false) Long adminId,
            @PathVariable Long id,
            @RequestParam String status
    ) {
        requireLogin(adminId);
        adminBookingService.updateStatus(id, status);
        return Result.success("状态更新成功");
    }

    private void requireLogin(Long adminId) {
        if (adminId == null) {
            throw new BusinessException(401, "未登录");
        }
    }
}
