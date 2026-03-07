package com.campus.guide.mapper;

import com.campus.guide.entity.Booking;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import java.time.LocalDate;
import java.util.List;

@Mapper
public interface BookingMapper {
    int insert(Booking booking);
    Booking selectById(@Param("id") Long id);
    List<Booking> selectByUserId(@Param("userId") Long userId);
    List<Booking> selectByDate(@Param("date") LocalDate date);
    List<Booking> selectByCondition(@Param("status") String status, @Param("date") LocalDate date);
    int update(Booking booking);
    int delete(@Param("id") Long id);
}

