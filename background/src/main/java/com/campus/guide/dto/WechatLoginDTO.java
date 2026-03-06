package com.campus.guide.dto;

import lombok.Data;
import jakarta.validation.constraints.NotBlank;

@Data
public class WechatLoginDTO {
    @NotBlank(message = "code不能为空")
    private String code;

    // 使用nickname（小写n）与前端保持一致
    private String nickname;
    private String avatarUrl;
}

