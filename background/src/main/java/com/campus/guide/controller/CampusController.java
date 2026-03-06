package com.campus.guide.controller;

import com.campus.guide.common.Result;
import com.campus.guide.dto.CampusFullDataDTO;
import com.campus.guide.service.CampusService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Slf4j
@RestController
@RequestMapping("/campus")
public class CampusController {

    @Autowired
    private CampusService campusService;

    @GetMapping("/all")
    public Result<List<CampusFullDataDTO>> getAllCampusData() {
        List<CampusFullDataDTO> data = campusService.getAllCampusFullData();
        return Result.success(data);
    }

    @GetMapping("/{id}")
    public Result<CampusFullDataDTO> getCampusData(@PathVariable Long id) {
        CampusFullDataDTO data = campusService.getCampusFullData(id);
        return Result.success(data);
    }
}
