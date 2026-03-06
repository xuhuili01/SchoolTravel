package com.campus.guide.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class TimelineItemDTO {
    private String type;
    private Long id;
    private Long postId;
    private String postTitle;
    private String content;
    private LocalDateTime createTime;
    private String timeDescription;
}
