-- 校园导览系统数据库表结构

-- 用户表
CREATE TABLE IF NOT EXISTS `user` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '用户ID',
    `openid` VARCHAR(100) UNIQUE NOT NULL COMMENT '微信openid',
    `nickname` VARCHAR(50) COMMENT '昵称',
    `avatar_url` VARCHAR(255) COMMENT '头像URL',
    `phone` VARCHAR(20) COMMENT '手机号',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 预约表
CREATE TABLE IF NOT EXISTS `booking` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '预约ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `date` DATE NOT NULL COMMENT '预约日期',
    `time_slot` VARCHAR(50) NOT NULL COMMENT '时间段',
    `people_count` INT NOT NULL DEFAULT 1 COMMENT '预约人数',
    `name` VARCHAR(50) NOT NULL COMMENT '联系人姓名',
    `phone` VARCHAR(20) NOT NULL COMMENT '联系电话',
    `note` VARCHAR(500) COMMENT '备注',
    `status` VARCHAR(20) NOT NULL DEFAULT '待审核' COMMENT '状态：待审核/已通过/已完成/已取消',
    `booking_code` VARCHAR(50) UNIQUE COMMENT '预约凭证编号',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_date` (`date`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='预约表';

-- 失物招领表
CREATE TABLE IF NOT EXISTS `lost_found` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `type` VARCHAR(20) NOT NULL COMMENT '类型：失物/招领',
    `title` VARCHAR(100) NOT NULL COMMENT '标题',
    `description` TEXT COMMENT '描述',
    `location` VARCHAR(200) COMMENT '地点',
    `contact` VARCHAR(100) COMMENT '联系方式',
    `images` TEXT COMMENT '图片URL列表，JSON格式',
    `status` VARCHAR(20) NOT NULL DEFAULT '丢失中' COMMENT '状态：丢失中/已找到/已认领',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_type` (`type`),
    INDEX `idx_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='失物招领表';

-- 帖子表
CREATE TABLE IF NOT EXISTS `post` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '帖子ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `type` VARCHAR(20) NOT NULL COMMENT '类型：text/video/question',
    `title` VARCHAR(200) COMMENT '标题',
    `content` TEXT COMMENT '内容',
    `images` TEXT COMMENT '图片URL列表，JSON格式',
    `videos` TEXT COMMENT '视频URL列表，JSON格式',
    `like_count` INT DEFAULT 0 COMMENT '点赞数',
    `comment_count` INT DEFAULT 0 COMMENT '评论数',
    `view_count` INT DEFAULT 0 COMMENT '浏览数',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    `update_time` DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_type` (`type`),
    INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='帖子表';

-- 评论表
CREATE TABLE IF NOT EXISTS `comment` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '评论ID',
    `post_id` BIGINT NOT NULL COMMENT '帖子ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `content` TEXT NOT NULL COMMENT '评论内容',
    `parent_id` BIGINT DEFAULT 0 COMMENT '父评论ID，0表示顶级评论',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_post_id` (`post_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='评论表';

-- 点赞记录表
CREATE TABLE IF NOT EXISTS `like_record` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `target_type` VARCHAR(20) NOT NULL COMMENT '目标类型：post/comment',
    `target_id` BIGINT NOT NULL COMMENT '目标ID',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY `uk_user_target` (`user_id`, `target_type`, `target_id`),
    INDEX `idx_target` (`target_type`, `target_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='点赞记录表';

-- 收藏表
CREATE TABLE IF NOT EXISTS `bookmark` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `post_id` BIGINT NOT NULL COMMENT '帖子ID',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    UNIQUE KEY `uk_user_post` (`user_id`, `post_id`),
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_post_id` (`post_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='收藏表';

-- 积分记录表
CREATE TABLE IF NOT EXISTS `points_record` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `action_type` VARCHAR(50) NOT NULL COMMENT '操作类型',
    `points` INT NOT NULL COMMENT '积分值',
    `description` VARCHAR(200) COMMENT '描述',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_create_time` (`create_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分记录表';

-- 积分兑换表
CREATE TABLE IF NOT EXISTS `points_reward` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `name` VARCHAR(100) NOT NULL COMMENT '奖励名称',
    `points` INT NOT NULL COMMENT '所需积分',
    `description` VARCHAR(500) COMMENT '描述',
    `image` VARCHAR(255) COMMENT '图片URL',
    `stock` INT DEFAULT 0 COMMENT '库存',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_points` (`points`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分兑换表';

-- 积分兑换记录表
CREATE TABLE IF NOT EXISTS `points_exchange` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `user_id` BIGINT NOT NULL COMMENT '用户ID',
    `reward_id` BIGINT NOT NULL COMMENT '奖励ID',
    `points` INT NOT NULL COMMENT '消耗积分',
    `status` VARCHAR(20) DEFAULT '待处理' COMMENT '状态：待处理/已处理/已取消',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_user_id` (`user_id`),
    INDEX `idx_reward_id` (`reward_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='积分兑换记录表';

-- 校区表
CREATE TABLE IF NOT EXISTS `campus` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '校区ID',
    `name` VARCHAR(50) NOT NULL COMMENT '校区名称',
    `longitude` DECIMAL(10, 6) COMMENT '经度',
    `latitude` DECIMAL(10, 6) COMMENT '纬度',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='校区表';

-- 地点分类表
CREATE TABLE IF NOT EXISTS `site_category` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '分类ID',
    `campus_id` BIGINT NOT NULL COMMENT '校区ID',
    `name` VARCHAR(50) NOT NULL COMMENT '分类名称',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_campus_id` (`campus_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地点分类表';

-- 地点表
CREATE TABLE IF NOT EXISTS `site` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT '地点ID',
    `campus_id` BIGINT NOT NULL COMMENT '校区ID',
    `category_id` BIGINT NOT NULL COMMENT '分类ID',
    `name` VARCHAR(100) NOT NULL COMMENT '地点名称',
    `aliases` VARCHAR(200) COMMENT '别名',
    `description` TEXT COMMENT '描述',
    `latitude` DECIMAL(10, 6) NOT NULL COMMENT '纬度',
    `longitude` DECIMAL(10, 6) NOT NULL COMMENT '经度',
    `image` VARCHAR(255) COMMENT '图片URL',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_campus_id` (`campus_id`),
    INDEX `idx_category_id` (`category_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='地点表';

-- 文化景点表
CREATE TABLE IF NOT EXISTS `culture_spot` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `name` VARCHAR(100) NOT NULL COMMENT '景点名称',
    `description` TEXT COMMENT '描述',
    `location` VARCHAR(200) COMMENT '位置',
    `image` VARCHAR(255) COMMENT '主图片URL',
    `images` TEXT COMMENT '图片列表，JSON格式',
    `tags` VARCHAR(200) COMMENT '标签，逗号分隔',
    `cultural_value` TEXT COMMENT '文化价值',
    `best_time` VARCHAR(50) COMMENT '最佳时间',
    `features` TEXT COMMENT '特色，JSON格式',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='文化景点表';

-- 校史表
CREATE TABLE IF NOT EXISTS `school_history` (
    `id` BIGINT PRIMARY KEY AUTO_INCREMENT COMMENT 'ID',
    `title` VARCHAR(200) NOT NULL COMMENT '标题',
    `content` TEXT COMMENT '内容',
    `year` INT COMMENT '年份',
    `period` VARCHAR(50) COMMENT '时期',
    `images` TEXT COMMENT '图片列表，JSON格式',
    `significance` VARCHAR(500) COMMENT '意义',
    `create_time` DATETIME DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
    INDEX `idx_year` (`year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='校史表';

-- 初始化数据
INSERT INTO `campus` (`name`, `longitude`, `latitude`) VALUES 
('雁山', 110.27672, 25.093706),
('育才', 110.325703, 25.264043);

INSERT INTO `points_reward` (`name`, `points`, `description`, `image`, `stock`) VALUES
('校园纪念品', 500, '精美校园纪念品一份', '/images/xiaohui.png', 10),
('专属头像框', 300, '限时专属头像框', '/images/xiaohui.png', 999),
('优先预约权', 200, '优先预约校园活动', '/images/xiaohui.png', 999),
('图书馆借阅特权', 400, '延长借阅期限至30天', '/images/book.png', 50),
('自习室优先使用权', 250, '优先使用自习室座位', '/images/book.png', 100),
('校园活动VIP门票', 600, '校园大型活动VIP门票', '/images/book.png', 20),
('校园餐厅优惠券', 150, '校园餐厅8折优惠券', '/images/book.png', 200),
('体育场馆免费券', 180, '免费使用体育场馆2小时', '/images/book.png', 80);

