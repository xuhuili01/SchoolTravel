package com.campus.guide.dto;

import lombok.Data;

@Data
public class UserProfileDTO {
    private Long id;
    private String nickname;
    private String avatarUrl;
    private String phone;
}
