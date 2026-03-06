package com.campus.guide.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Min;
import java.time.LocalDate;

@Data
public class BookingDTO {
    @NotNull(message = "预约日期不能为空")
    private LocalDate date;

    @NotBlank(message = "时间段不能为空")
    private String timeSlot;

    @NotNull(message = "预约人数不能为空")
    @Min(value = 1, message = "预约人数至少为1人")
    private Integer peopleCount;

    @NotBlank(message = "联系人姓名不能为空")
    private String name;

    @NotBlank(message = "联系电话不能为空")
    private String phone;

    private String note;
}

