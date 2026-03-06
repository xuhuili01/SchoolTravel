package com.campus.guide.service;

import com.campus.guide.common.Exception.BusinessException;
import com.campus.guide.dto.UserProfileDTO;
import com.campus.guide.dto.UserProfileUpdateDTO;
import com.campus.guide.entity.User;
import com.campus.guide.mapper.UserMapper;
import org.springframework.stereotype.Service;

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
