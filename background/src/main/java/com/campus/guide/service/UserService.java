package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.dto.UserProfileDTO;
import com.campus.guide.dto.UserProfileUpdateDTO;
import com.campus.guide.entity.User;
import com.campus.guide.mapper.UserMapper;
import com.github.pagehelper.PageHelper;
import com.github.pagehelper.PageInfo;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class UserService {

    private final UserMapper userMapper;

    public UserService(UserMapper userMapper) {
        this.userMapper = userMapper;
    }

    public UserProfileDTO getProfile(Long userId) {
        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        return toDTO(user);
    }

    public PageInfo<User> adminList(String keyword, int page, int size) {
        PageHelper.startPage(page, size);
        List<User> list = userMapper.selectByCondition(keyword);
        return new PageInfo<>(list);
    }

    public User adminGetById(Long id) {
        User user = userMapper.selectById(id);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        return user;
    }

    @Transactional
    public void adminUpdate(User user) {
        if (user == null || user.getId() == null) {
            throw new BusinessException(400, "用户ID不能为空");
        }
        User existing = userMapper.selectById(user.getId());
        if (existing == null) {
            throw new BusinessException(404, "用户不存在");
        }
        userMapper.update(user);
    }

    @Transactional
    public void adminDelete(Long id) {
        User existing = userMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException(404, "用户不存在");
        }
        userMapper.delete(id);
    }

    public UserProfileDTO updateProfile(Long userId, UserProfileUpdateDTO updateDTO) {
        User update = new User();
        update.setId(userId);
        update.setNickname(updateDTO.getNickname());
        update.setAvatarUrl(updateDTO.getAvatarUrl());
        update.setPhone(updateDTO.getPhone());

        userMapper.update(update);

        User user = userMapper.selectById(userId);
        if (user == null) {
            throw new BusinessException(404, "用户不存在");
        }
        return toDTO(user);
    }

    private UserProfileDTO toDTO(User user) {
        UserProfileDTO dto = new UserProfileDTO();
        dto.setId(user.getId());
        dto.setNickname(user.getNickname());
        dto.setAvatarUrl(user.getAvatarUrl());
        dto.setPhone(user.getPhone());
        return dto;
    }
}
