package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Bookmark {
    private Long id;
    private Long userId;
    private Long postId;
    private LocalDateTime createTime;
}

