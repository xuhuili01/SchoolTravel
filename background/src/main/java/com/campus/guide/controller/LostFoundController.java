package com.campus.guide.controller;

import com.campus.guide.common.Result;
import com.campus.guide.entity.LostFound;
import com.campus.guide.service.LostFoundService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/lost-found")
public class LostFoundController {

    @Autowired
    private LostFoundService lostFoundService;

    @PostMapping("/create")
    public Result<LostFound> createLostFound(@RequestHeader("userId") Long userId,
                                             @RequestBody LostFound lostFound) {
        lostFound.setUserId(userId);
        LostFound result = lostFoundService.createLostFound(lostFound);
        return Result.success("发布成功", result);
    }

    @GetMapping("/list")
    public Result<List<LostFound>> getList(@RequestParam(required = false) String type,
                                           @RequestParam(required = false) String status,
                                           @RequestParam(required = false) String keyword) {
        List<LostFound> list = lostFoundService.getLostFoundList(type, status, keyword);
        return Result.success(list);
    }

    @GetMapping("/{id}")
    public Result<LostFound> getById(@PathVariable Long id) {
        LostFound lostFound = lostFoundService.getLostFoundById(id);
        return Result.success(lostFound);
    }

    @GetMapping("/my")
    public Result<List<LostFound>> getMyList(@RequestHeader("userId") Long userId) {
        List<LostFound> list = lostFoundService.getLostFoundByUserId(userId);
        return Result.success(list);
    }

    @PutMapping("/{id}")
    public Result<?> update(@RequestHeader("userId") Long userId, @PathVariable Long id, @RequestBody LostFound lostFound) {
        lostFound.setId(id);
        lostFoundService.updateLostFound(userId, lostFound);
        return Result.success("更新成功");
    }

    @DeleteMapping("/{id}")
    public Result<?> delete(@RequestHeader("userId") Long userId, @PathVariable Long id) {
        lostFoundService.deleteLostFound(userId, id);
        return Result.success("删除成功");
    }
}

