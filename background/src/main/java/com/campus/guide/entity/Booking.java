package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class Booking {
    private Long id;
    private Long userId;
    private LocalDate date;
    private String timeSlot;
    private Integer peopleCount;
    private String name;
    private String phone;
    private String note;
    private String status;
    private String bookingCode;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

