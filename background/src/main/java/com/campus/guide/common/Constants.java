package com.campus.guide.common;

public class Constants {
    
    // 预约状态
    public static final String BOOKING_STATUS_PENDING = "待审核";
    public static final String BOOKING_STATUS_APPROVED = "已通过";
    public static final String BOOKING_STATUS_COMPLETED = "已完成";
    public static final String BOOKING_STATUS_CANCELED = "已取消";

    // 失物招领状态
    public static final String LOST_FOUND_STATUS_LOST = "丢失中";
    public static final String LOST_FOUND_STATUS_FOUND = "已找到";
    public static final String LOST_FOUND_STATUS_CLAIMED = "已认领";

    // 失物招领类型
    public static final String LOST_FOUND_TYPE_LOST = "失物";
    public static final String LOST_FOUND_TYPE_FOUND = "招领";

    // 帖子类型
    public static final String POST_TYPE_TEXT = "text";
    public static final String POST_TYPE_VIDEO = "video";
    public static final String POST_TYPE_QUESTION = "question";

    // 点赞目标类型
    public static final String LIKE_TARGET_POST = "post";
    public static final String LIKE_TARGET_COMMENT = "comment";

    // 积分操作类型
    public static final String POINTS_ACTION_SIGN_IN = "每日签到";
    public static final String POINTS_ACTION_POST = "发布游记";
    public static final String POINTS_ACTION_VIDEO = "发布视频";
    public static final String POINTS_ACTION_SHARE = "分享内容";
    public static final String POINTS_ACTION_COMMENT = "评论互动";
    public static final String POINTS_ACTION_LIKE = "点赞内容";

    // 积分值
    public static final Integer POINTS_SIGN_IN = 10;
    public static final Integer POINTS_POST = 50;
    public static final Integer POINTS_VIDEO = 80;
    public static final Integer POINTS_SHARE = 20;
    public static final Integer POINTS_COMMENT = 5;
    public static final Integer POINTS_LIKE = 2;

    // JWT Token前缀
    public static final String TOKEN_PREFIX = "Bearer ";

    // 文件上传路径
    public static final String UPLOAD_PATH = "./images";
}


