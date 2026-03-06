package com.campus.guide.service;

import com.campus.guide.common.Constants;
import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.dto.TimeSlotAvailabilityDTO;
import com.campus.guide.entity.Booking;
import com.campus.guide.entity.TimeSlot;
import com.campus.guide.mapper.BookingMapper;
import com.campus.guide.mapper.TimeSlotMapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Slf4j
@Service
public class BookingService {

    private final BookingMapper bookingMapper;
    private final TimeSlotMapper timeSlotMapper;

    @Value("${admin.key:}")
    private String adminKey;

    private static final Pattern TIME_SLOT_PATTERN = Pattern.compile("^\\d{2}:\\d{2}-\\d{2}:\\d{2}$");
    private static final Set<String> BOOKING_STATUSES = Set.of(
            Constants.BOOKING_STATUS_PENDING,
            Constants.BOOKING_STATUS_APPROVED,
            Constants.BOOKING_STATUS_COMPLETED,
            Constants.BOOKING_STATUS_CANCELED
    );

    public BookingService(BookingMapper bookingMapper, TimeSlotMapper timeSlotMapper) {
        this.bookingMapper = bookingMapper;
        this.timeSlotMapper = timeSlotMapper;
    }

    /**
     * 获取指定日期的时段余量
     */
    public List<TimeSlotAvailabilityDTO> getTimeSlotAvailability(LocalDate date) {
        // 获取所有启用的时段配置
        List<TimeSlot> timeSlots = timeSlotMapper.selectAllEnabled();
        
        // 获取该日期所有有效预约（非取消状态）
        List<Booking> bookings = bookingMapper.selectByDate(date);
        Map<String, Integer> bookedCountMap = bookings.stream()
            .filter(b -> !Constants.BOOKING_STATUS_CANCELED.equals(b.getStatus()))
            .collect(Collectors.groupingBy(
                Booking::getTimeSlot,
                Collectors.summingInt(Booking::getPeopleCount)
            ));
        
        // 构建时段余量DTO
        List<TimeSlotAvailabilityDTO> result = new ArrayList<>();
        for (TimeSlot slot : timeSlots) {
            int booked = bookedCountMap.getOrDefault(slot.getTimeRange(), 0);
            int remaining = slot.getCapacity() - booked;
            
            TimeSlotAvailabilityDTO dto = new TimeSlotAvailabilityDTO();
            dto.setId(slot.getId());
            dto.setTimeRange(slot.getTimeRange());
            dto.setCapacity(slot.getCapacity());
            dto.setRemaining(Math.max(remaining, 0));
            dto.setAvailable(remaining > 0);
            dto.setSortOrder(slot.getSortOrder());
            result.add(dto);
        }
        
        return result;
    }

    @Transactional
    public Booking createBooking(Booking booking) {
        if (booking.getDate() == null) {
            throw new BusinessException(400, "预约日期不能为空");
        }
        if (booking.getDate().isBefore(LocalDate.now())) {
            throw new BusinessException(400, "预约日期不能早于今天");
        }
        if (booking.getTimeSlot() == null || booking.getTimeSlot().isBlank()) {
            throw new BusinessException(400, "时间段不能为空");
        }
        if (!TIME_SLOT_PATTERN.matcher(booking.getTimeSlot().trim()).matches()) {
            throw new BusinessException(400, "时间段格式错误，应为 HH:mm-HH:mm");
        }
        if (booking.getPeopleCount() == null || booking.getPeopleCount() < 1) {
            throw new BusinessException(400, "预约人数不能为空或小于1");
        }

        // 检查时段是否存在并获取容量
        TimeSlot timeSlot = findTimeSlotByRange(booking.getTimeSlot());
        if (timeSlot == null || !timeSlot.getEnabled()) {
            throw new BusinessException(400, "该时间段不存在或已停用");
        }

        // 检查时段容量
        List<Booking> existingBookings = bookingMapper.selectByDate(booking.getDate());
        int bookedCount = existingBookings.stream()
            .filter(b -> b.getTimeSlot().equals(booking.getTimeSlot())
                && !Constants.BOOKING_STATUS_CANCELED.equals(b.getStatus()))
            .mapToInt(Booking::getPeopleCount)
            .sum();
        
        int availableCapacity = timeSlot.getCapacity() - bookedCount;
        if (booking.getPeopleCount() > availableCapacity) {
            throw new BusinessException(400, "该时间段剩余名额不足，仅剩 " + availableCapacity + " 个名额");
        }

        // 生成预约凭证编号
        String bookingCode = generateBookingCode(booking.getDate());
        booking.setBookingCode(bookingCode);
        booking.setStatus(Constants.BOOKING_STATUS_PENDING);

        bookingMapper.insert(booking);
        return booking;
    }

    /**
     * 根据时段范围查找时段配置
     */
    private TimeSlot findTimeSlotByRange(String timeRange) {
        List<TimeSlot> timeSlots = timeSlotMapper.selectAllEnabled();
        return timeSlots.stream()
            .filter(slot -> slot.getTimeRange().equals(timeRange))
            .findFirst()
            .orElse(null);
    }

    public List<Booking> getBookingsByUserId(Long userId) {
        return bookingMapper.selectByUserId(userId);
    }

    public Booking getBookingById(Long userId, Long id) {
        Booking booking = bookingMapper.selectById(id);
        if (booking == null) {
            throw new BusinessException(404, "预约不存在");
        }
        if (!booking.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权限查看此预约");
        }
        return booking;
    }

    @Transactional
    public void updateBookingStatus(String adminKeyHeader, Long id, String status) {
        requireAdmin(adminKeyHeader);
        Booking booking = bookingMapper.selectById(id);
        if (booking == null) {
            throw new BusinessException(404, "预约不存在");
        }
        if (status == null || status.isBlank() || !BOOKING_STATUSES.contains(status)) {
            throw new BusinessException(400, "非法状态值");
        }

        // 基本状态流转校验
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

    @Transactional
    public void cancelBooking(Long userId, Long id) {
        Booking booking = bookingMapper.selectById(id);
        if (booking == null) {
            throw new BusinessException(404, "预约不存在");
        }
        if (!booking.getUserId().equals(userId)) {
            throw new BusinessException(403, "无权限取消此预约");
        }
        if (!booking.getStatus().equals(Constants.BOOKING_STATUS_PENDING)) {
            throw new BusinessException("只能取消待审核的预约");
        }
        booking.setStatus(Constants.BOOKING_STATUS_CANCELED);
        bookingMapper.update(booking);
    }

    private void requireAdmin(String adminKeyHeader) {
        if (adminKey == null || adminKey.isBlank()) {
            throw new BusinessException(403, "管理员功能未启用");
        }
        if (adminKeyHeader == null || adminKeyHeader.isBlank() || !adminKey.equals(adminKeyHeader)) {
            throw new BusinessException(403, "无权限执行该操作");
        }
    }

    private String generateBookingCode(LocalDate date) {
        String dateStr = date.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomStr = UUID.randomUUID().toString().substring(0, 4).toUpperCase();
        return "YY" + dateStr + randomStr;
    }
}

