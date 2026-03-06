package com.campus.guide.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UserProfileUpdateDTO {

    @Size(max = 50, message = "昵称长度不能超过50")
    private String nickname;

    @Size(max = 255, message = "头像地址过长")
    private String avatarUrl;

    @Size(max = 20, message = "手机号长度不能超过20")
    private String phone;
}
