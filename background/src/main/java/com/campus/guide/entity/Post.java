package com.campus.guide.entity;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class Post {
    private Long id;
    private Long userId;
    private String nickname;
    private String avatarUrl;
    private String type;
    private String title;
    private String content;
    private String images;
    private String videos;
    private Integer likeCount;
    private Integer bookmarkCount;
    private Integer commentCount;
    private Integer viewCount;
    private LocalDateTime createTime;
    private LocalDateTime updateTime;
}

