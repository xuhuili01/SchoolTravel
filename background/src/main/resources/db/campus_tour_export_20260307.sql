-- MySQL dump 10.13  Distrib 8.0.38, for Win64 (x86_64)
--
-- Host: localhost    Database: campus_tour
-- ------------------------------------------------------
-- Server version	8.0.38

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!50503 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `admin_user`
--

DROP TABLE IF EXISTS `admin_user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `admin_user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '管理员ID',
  `username` varchar(64) NOT NULL COMMENT '用户名',
  `password_hash` varchar(255) NOT NULL COMMENT '密码Hash(BCrypt)',
  `enabled` tinyint(1) NOT NULL DEFAULT '1' COMMENT '是否启用',
  `last_login_time` datetime DEFAULT NULL COMMENT '上次登录时间',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_admin_username` (`username`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='管理员账号表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `admin_user`
--

LOCK TABLES `admin_user` WRITE;
/*!40000 ALTER TABLE `admin_user` DISABLE KEYS */;
INSERT INTO `admin_user` VALUES (1,'admin','$2a$10$g6EDM0jdgEk.GXxufW0Z8.BBk8Zoj8SGRxlXWtHkgrhNQslwT4enW',1,'2026-03-07 17:37:36','2026-03-07 00:09:24','2026-03-07 17:37:35');
/*!40000 ALTER TABLE `admin_user` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `booking`
--

DROP TABLE IF EXISTS `booking`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `booking` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '预约ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `date` date NOT NULL COMMENT '预约日期',
  `time_slot` varchar(50) NOT NULL COMMENT '时间段',
  `people_count` int NOT NULL DEFAULT '1' COMMENT '预约人数',
  `name` varchar(50) NOT NULL COMMENT '联系人姓名',
  `phone` varchar(20) NOT NULL COMMENT '联系电话',
  `note` varchar(500) DEFAULT NULL COMMENT '备注',
  `status` varchar(20) NOT NULL DEFAULT '待审核' COMMENT '状态：待审核/已通过/已完成/已取消',
  `booking_code` varchar(50) DEFAULT NULL COMMENT '预约凭证编号',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `booking_code` (`booking_code`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_date` (`date`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='预约表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `booking`
--

LOCK TABLES `booking` WRITE;
/*!40000 ALTER TABLE `booking` DISABLE KEYS */;
INSERT INTO `booking` VALUES (1,1,'2026-03-05','10:30-12:00',1,'小明','13622334455','萨芬','已通过','YY202603053F0A','2026-03-04 20:42:37','2026-03-07 11:41:37'),(2,1,'2026-03-10','14:00-15:30',2,'测试用户','13800138000','测试预约','已完成','YY20260310CA6C','2026-03-05 23:48:34','2026-03-07 12:11:05'),(3,1,'2026-03-09','09:00-10:30',1,'李华','17922338976','玩','已取消','YY20260309993B','2026-03-07 12:17:49','2026-03-07 12:18:11');
/*!40000 ALTER TABLE `booking` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `bookmark`
--

DROP TABLE IF EXISTS `bookmark`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `bookmark` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `post_id` bigint NOT NULL COMMENT '帖子ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_post` (`user_id`,`post_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_post_id` (`post_id`)
) ENGINE=InnoDB AUTO_INCREMENT=80 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='收藏表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `bookmark`
--

LOCK TABLES `bookmark` WRITE;
/*!40000 ALTER TABLE `bookmark` DISABLE KEYS */;
INSERT INTO `bookmark` VALUES (9,1,3,'2026-03-04 19:58:45'),(42,1,12,'2026-03-06 00:03:23'),(49,1,9,'2026-03-07 21:48:06'),(63,1,4,'2026-03-07 22:11:17'),(71,1,6,'2026-03-07 22:12:05'),(73,1,1,'2026-03-07 22:13:54'),(74,1,5,'2026-03-07 22:14:14'),(76,1,2,'2026-03-07 22:14:43'),(78,1,7,'2026-03-07 22:14:57'),(79,1,8,'2026-03-07 22:15:03');
/*!40000 ALTER TABLE `bookmark` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `campus`
--

DROP TABLE IF EXISTS `campus`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `campus` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '校区名称',
  `longitude` decimal(10,7) DEFAULT NULL COMMENT '校区中心经度',
  `latitude` decimal(10,7) DEFAULT NULL COMMENT '校区中心纬度',
  `description` varchar(500) DEFAULT NULL COMMENT '校区描述',
  `boundary_points` json DEFAULT NULL COMMENT '校区边界坐标点数组',
  `default_site_id` bigint DEFAULT NULL COMMENT '默认地点ID',
  `use_map_image` tinyint(1) DEFAULT '0' COMMENT '是否使用自定义地图图片',
  `map_image_url` varchar(255) DEFAULT NULL COMMENT '地图图片URL',
  `map_image_bounds` json DEFAULT NULL COMMENT '地图图片边界',
  `map_image_opacity` decimal(2,1) DEFAULT '0.8' COMMENT '地图图片透明度',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='校区表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `campus`
--

LOCK TABLES `campus` WRITE;
/*!40000 ALTER TABLE `campus` DISABLE KEYS */;
INSERT INTO `campus` VALUES (1,'藏龙岛校区',114.4350000,30.4180000,'湖北经济学院主校区','[{\"latitude\": 30.42576, \"longitude\": 114.437469}, {\"latitude\": 30.423334, \"longitude\": 114.44141}, {\"latitude\": 30.420502, \"longitude\": 114.445133}, {\"latitude\": 30.418494, \"longitude\": 114.442769}, {\"latitude\": 30.416551, \"longitude\": 114.44073}, {\"latitude\": 30.41514, \"longitude\": 114.438461}, {\"latitude\": 30.413363, \"longitude\": 114.436307}, {\"latitude\": 30.410325, \"longitude\": 114.431825}, {\"latitude\": 30.415067, \"longitude\": 114.425692}]',15,0,NULL,NULL,0.8,'2026-03-04 21:24:01','2026-03-05 00:17:55');
/*!40000 ALTER TABLE `campus` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `comment`
--

DROP TABLE IF EXISTS `comment`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `comment` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '评论ID',
  `post_id` bigint NOT NULL COMMENT '帖子ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `content` text NOT NULL COMMENT '评论内容',
  `parent_id` bigint DEFAULT '0' COMMENT '父评论ID，0表示顶级评论',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_post_id` (`post_id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_parent_id` (`parent_id`)
) ENGINE=InnoDB AUTO_INCREMENT=18 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='评论表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `comment`
--

LOCK TABLES `comment` WRITE;
/*!40000 ALTER TABLE `comment` DISABLE KEYS */;
INSERT INTO `comment` VALUES (1,1,1,'确实很美！我也去过！',0,'2026-02-26 15:42:43'),(2,1,1,'樱花什么时候开的最盛？',0,'2026-02-26 16:12:43'),(3,1,1,'下周去看看，谢谢分享！',0,'2026-02-26 16:32:43'),(4,2,1,'视频拍得真好！',0,'2026-02-26 13:42:43'),(5,2,1,'请问用的是什么设备拍摄的？',0,'2026-02-26 14:42:43'),(6,3,1,'周末是8点开门，不需要预约',0,'2026-02-25 20:42:43'),(7,3,1,'工作日是7点开门',0,'2026-02-25 22:42:43'),(8,3,1,'谢谢楼上解答！',0,'2026-02-26 01:42:43'),(9,4,1,'我也觉得很好吃！',0,'2026-02-25 18:42:43'),(10,4,1,'多少钱一份？',0,'2026-02-25 20:42:43'),(11,4,1,'大概15元左右，很实惠',0,'2026-02-25 21:42:43'),(12,5,1,'撒旦发射点',NULL,'2026-03-02 19:14:47'),(13,11,1,'风格',NULL,'2026-03-05 15:00:09'),(14,11,1,'第三方',NULL,'2026-03-05 15:32:29'),(15,11,1,'的萨芬',NULL,'2026-03-05 15:35:09'),(16,11,1,'的是法国还是',NULL,'2026-03-05 15:42:43'),(17,12,1,'好',0,'2026-03-05 23:51:22');
/*!40000 ALTER TABLE `comment` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `cultural_feature`
--

DROP TABLE IF EXISTS `cultural_feature`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `cultural_feature` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(100) NOT NULL COMMENT '标题',
  `content` varchar(200) DEFAULT NULL COMMENT '内容/口号',
  `icon` varchar(50) DEFAULT NULL COMMENT '图标',
  `description` text COMMENT '详细描述',
  `significance` varchar(200) DEFAULT NULL COMMENT '重要意义',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='校园文化特色表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `cultural_feature`
--

LOCK TABLES `cultural_feature` WRITE;
/*!40000 ALTER TABLE `cultural_feature` DISABLE KEYS */;
INSERT INTO `cultural_feature` VALUES (1,'校训精神','厚德博学 经世济民','📚','校训体现了学校对人才培养的根本要求，强调道德修养与学术能力的统一，理论与实践的结合。','引领师生价值追求','2026-03-04 21:38:26','2026-03-04 21:38:26'),(2,'办学理念','育人为本，质量立校，特色兴校','🎓','坚持以人才培养为中心，注重教育质量，突出办学特色，推动学校内涵式发展。','指导学校发展方向','2026-03-04 21:38:26','2026-03-04 21:38:26'),(3,'文化传统','传承优秀文化，弘扬时代精神，培育文化自信','🏛️','继承和发扬中华优秀传统文化，吸收借鉴世界先进文化成果，培育具有文化自信的时代新人。','塑造校园文化品格','2026-03-04 21:38:26','2026-03-04 21:38:26'),(4,'学术氛围','崇尚学术，追求真理，勇于创新','🔬','营造浓厚的学术氛围，鼓励师生开展科学研究，培养创新精神和实践能力。','提升学术创新能力','2026-03-04 21:38:26','2026-03-04 21:38:26'),(5,'校园活动','丰富多彩，形式多样，特色鲜明','🎭','开展各类学术、文化、体育、艺术活动，丰富校园文化生活，促进学生全面发展。','活跃校园文化氛围','2026-03-04 21:38:26','2026-03-04 21:38:26'),(6,'经管特色','以经济学、管理学为主干，多学科协调发展','💰','学校突出经管学科优势，形成了鲜明的办学特色，为区域经济发展培养了大量应用型人才。','彰显办学特色优势','2026-03-04 21:38:26','2026-03-04 21:38:26'),(7,'实践教学','理论联系实际，注重实践能力培养','🔧','学校重视实践教学环节，建有多个实验实训中心，培养学生的实践能力和创新精神。','提升人才培养质量','2026-03-04 21:38:26','2026-03-04 21:38:26'),(8,'校园环境','生态优美，设施完善，文化浓厚','🌳','校园环境优美，教学设施先进，文化氛围浓厚，为师生提供了良好的学习生活环境。','营造育人环境','2026-03-04 21:38:26','2026-03-07 13:15:23');
/*!40000 ALTER TABLE `cultural_feature` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `culture_spot`
--

DROP TABLE IF EXISTS `culture_spot`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `culture_spot` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL COMMENT '景点名称',
  `description` text COMMENT '景点描述',
  `location` varchar(200) DEFAULT NULL COMMENT '地理位置',
  `image` varchar(255) DEFAULT NULL COMMENT '主图URL',
  `images` json DEFAULT NULL COMMENT '多图URL数组',
  `tags` varchar(200) DEFAULT NULL COMMENT '标签（逗号分隔）',
  `cultural_value` text COMMENT '文化价值',
  `best_time` varchar(100) DEFAULT NULL COMMENT '最佳参观时间',
  `features` json DEFAULT NULL COMMENT '特色功能数组',
  `characters` json DEFAULT NULL COMMENT '人物信息JSON（经济学家雕塑长廊等）',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='生态文化园景点表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `culture_spot`
--

LOCK TABLES `culture_spot` WRITE;
/*!40000 ALTER TABLE `culture_spot` DISABLE KEYS */;
INSERT INTO `culture_spot` VALUES (1,'求索桥','求索桥位于樱花谷西侧，横跨积思河，以屈原名句\"路漫漫其修远兮，吾将上下而求索\"命名，象征不断追求真理与知识的精神。桥体形若彩虹，采用波浪形透明顶棚设计，由钢架支撑。','樱花谷西侧，积思河上','/images/QiusuoBridge.png',NULL,'桥梁,水系,学术','求索桥承载着深厚的文化内涵，它不仅是连接校园东西两区的重要通道，更是学校\"厚德博学 经世济民\"校训精神的具象化表达。桥身的波浪形设计寓意着学术探索之路的曲折与波澜，透明顶棚则象征着对知识与真理的通透追求。作为校园文化地标，求索桥激励着每一位师生在学术与人生道路上勇毅前行，以厚德立身，以博学求知，以经世济民为己任，不断追求卓越，服务社会。','四季皆宜','[\"晨读佳地\", \"拍照打卡\", \"文化象征\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(2,'经济学家雕塑长廊','经济学家雕塑长廊由卡尔·马克思、亚当·斯密、孙冶方等10位中外著名的经济学家、诺贝尔经济学奖获得者的雕像组成，分布于樱花谷两侧，与校园山水路桥搭配和谐，浑然一体。经济学家雕塑体现了学校以经济管理学科为主干的办学特色，激励师生仰望大师，见贤思齐，追求学术卓越。','樱花谷两侧','/images/Jingji.png',NULL,'雕塑,经济学,学术','经济学家雕塑体现了学校以经济管理学科为主干的办学特色，激励师生仰望大师，见贤思齐，追求学术卓越。','全天开放','[\"学术交流\", \"文化教育\", \"历史展示\"]','[{\"img\": \"/images/Makesi.png\", \"name\": \"卡尔·马克思\", \"quote\": \"剩余价值是雇佣工人的剩余劳动所创造的被资本家无偿占有的那部分价值，是资本主义生产关系的本质体现。\", \"title\": \"马克思主义创始人\", \"lifespan\": \"1818年-1883年\", \"nationality\": \"德国人\", \"representative_work\": \"《资本论》\"}, {\"img\": \"/images/yadangsimi.png\", \"name\": \"亚当·斯密\", \"quote\": \"他所追求的仅仅是自己的安全或私利，但是在他这样做的时候，有一只看不见的手在引导着他去帮助实现另外一种目标，尽管该目标并非是他的本意。追逐个人利益的结果，使他经常地增进社会利益，其效果要比他真的想要增进社会利益时更好。\", \"title\": \"现代经济学创立者\", \"lifespan\": \"1723年-1790年\", \"nationality\": \"英国人\", \"representative_work\": \"《国富论》\"}, {\"img\": \"/images/maxieer.png\", \"name\": \"阿尔弗雷德·马歇尔\", \"quote\": \"当需求价格等于供给价格时，产量没有增加或减少的趋势，它处于均衡状态之中。当供求均衡时，一个单位的时间内所生产的商品量可以叫做均衡产量，它的售价可以叫做均衡价格。\", \"title\": \"微观经济学奠基人\", \"lifespan\": \"1842年-1924年\", \"nationality\": \"英国人\", \"representative_work\": \"《经济学原理》\"}, {\"img\": \"/images/baoluo.png\", \"name\": \"保罗·萨缪尔森\", \"quote\": \"前方魅人的经济学世界正等着你去遨游。\", \"title\": \"新古典综合派代表，1970年诺贝尔经济学奖获得者\", \"lifespan\": \"1915年-2009年\", \"nationality\": \"美国人\", \"representative_work\": \"《经济学》\"}, {\"img\": \"/images/mierdun.png\", \"name\": \"米尔顿·弗里德曼\", \"quote\": \"通货膨胀总是而且到处都是一种货币现象。\", \"title\": \"货币主义学派创始人，1976年诺贝尔经济学奖获得者\", \"lifespan\": \"1912年-2006年\", \"nationality\": \"美国人\", \"representative_work\": \"《资本主义与自由》\"}, {\"img\": \"/images/hayeke.png\", \"name\": \"弗里德里希·哈耶克\", \"quote\": \"我们选择的自由，就一个竞争社会而言，依赖于这样的事实，若某人拒绝满足我们的愿望，我们可以转而与另一人谈判，但若我们面对的是一个垄断了我们命脉的权威，我们就只能寄希望于他的仁慈了。\", \"title\": \"新自由主义学派代表，1974年诺贝尔经济学奖获得者\", \"lifespan\": \"1899年-1992年\", \"nationality\": \"英籍奥地利人\", \"representative_work\": \"《通往奴役之路》\"}, {\"img\": \"/images/sunzhifang.png\", \"name\": \"孙冶方\", \"quote\": \"时间节约规律就是社会平均必要劳动量的规律，也就是价值规律。\", \"title\": \"中国当代马克思主义经济学家\", \"lifespan\": \"1908年-1983年\", \"nationality\": \"江苏无锡人\", \"representative_work\": \"《社会主义经济的若干理论问题》\"}, {\"img\": \"/images/mayinchu.png\", \"name\": \"马寅初\", \"quote\": \"此后应该贯彻执行在优先发展重工业的基础上发展工业必须和发展农业并举的方针，加速农业的发展，积极地发展原材料工业。\", \"title\": \"中国当代经济学家\", \"lifespan\": \"1882年-1982年\", \"nationality\": \"浙江嵊县人\", \"representative_work\": \"《新人口论》\"}, {\"img\": \"/images/kaiensi.png\", \"name\": \"梅纳德·凯恩斯\", \"quote\": \"我们可以靠增加货币支出来增加就业量，一直到实际工资降低到与劳动力之边际负效用相等时为止。这一点，依据定义就是充分就业之点。\", \"title\": \"现代宏观经济学奠基人\", \"lifespan\": \"1883年-1946年\", \"nationality\": \"英国人\", \"representative_work\": \"《就业、利息和货币通论》\"}, {\"img\": \"/images/kesi.png\", \"name\": \"罗纳德·科斯\", \"quote\": \"一旦考虑到进行市场交易的成本，合法权利的初始界定会对经济制度的运行效率产生影响。\", \"title\": \"新制度经济学派代表，1991年诺贝尔经济学奖获得者\", \"lifespan\": \"1910年-2013年\", \"nationality\": \"美籍英国人\", \"representative_work\": \"《社会成本问题》\"}]','2026-03-04 21:38:26','2026-03-04 21:38:26'),(3,'樱花谷','樱花谷中的樱花为早樱，樱花树沿着积思河两侧大规模、集中式种植，形成一条绵延700余米的樱花大道。每年三月，染井吉野樱等多个品种的樱花盛开，整片区域被粉白相间的花海覆盖。河岸两旁的樱花在春风中轻舞飞扬，花瓣随风飘落，营造出如雪般的视觉效果，成为校园春季特有的观赏胜地。','校园东侧，积思河两岸','/images/yinghuagu.png',NULL,'樱花,春季,休闲','樱花谷承载着浓厚的文化内涵，它不仅是校园内的自然景观，更是学校文化精神的象征。樱花的短暂绚烂象征着青春的美好与易逝，提醒师生珍惜时光，奋发向上；而樱花盛开时的团结繁茂，也寓意着学校的凝聚力和向心力。每年樱花季，师生们在此相聚，赏樱交流，形成了独特的校园文化传统，成为学校对外展示的重要窗口和师生共同的美好记忆。','3-4月樱花季','[\"赏花胜地\", \"文化活动\", \"休闲放松\", \"拍照打卡\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(4,'芳华林','芳华林位于勤人坡上，从空中俯瞰，勤人坡的两片树林如展翅的蝴蝶，而靠近图书馆的一片更似一朵盛开的花朵。芳华林喻指我校学子正值青春年华，勤学苦读，胸藏万卷，散发书香气质。','勤人坡上，图书馆附近','https://cdnjson.com/images/2023/02/26/scenery_jiashan.jpg',NULL,'树林,晨读,休闲','芳华林承载着学校对青年学子的殷切期望与美好祝愿。其独特的蝴蝶与花朵形态，象征着青春的活力与绽放的潜力；而\"芳华\"二字，既喻指学子们的美好年华，也寄寓着学校对他们成长成才的期许。这里不仅是晨读学习的理想场所，更是校园文化中\"青春、勤学、向上\"精神的具象化体现，激励着一代又一代学子珍惜时光，努力奋进。','清晨或傍晚','[\"晨读佳地\", \"散步休闲\", \"自然氧吧\", \"拍照打卡\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(5,'经世柱','经世柱位于湖北经济学院东大门，是学校标志性建筑之一，由四根形象柱组成，象征校训\"厚德、博学、经世、济民\"，代表学校培养兼具道德修养、广博知识和社会服务能力的人才。形象柱设计简约大气，象征学校精神文化的传承与发扬，体现出坚韧不拔、屹立不倒的精神。柱间的空隙象征教育的广阔天地，鼓励学子在知识的海洋中探索和超越。','湖北经济学院东大门','/images/jingshizhu.png',NULL,'雕塑,标志性建筑,文化','经世柱作为学校的标志性建筑，承载着深厚的文化内涵与精神寄托。四根立柱分别对应校训\"厚德、博学、经世、济民\"，是学校核心价值观的物化体现；其简约大气的设计，象征着学校精神文化的传承与发扬，彰显出坚韧不拔、屹立不倒的精神品质；柱间的空隙则寓意着教育的广阔天地与无限可能，鼓励学子们在知识的海洋中自由探索、不断超越。经世柱不仅是学校对外展示的重要窗口，更是全校师生共同的精神图腾，激励着一代又一代经院人践行校训精神，为社会发展贡献智慧与力量。','全天开放','[\"拍照打卡\", \"文化展示\", \"标志性建筑\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(6,'计算工具陈列馆','计算工具陈列馆建成于2010年，展现了计算工具从远古至今的发展历程。馆内收藏了多种古代计数工具，如结绳记事、西周陶丸、汉代象牙算筹，以及明清时期的各类算盘，展示了中国古代计算工具的多样性和演变轨迹。展品包括清代文房四宝算盘、陶瓷算盘等，反映了算盘文化在民俗中的深远影响。陈列馆还展出近现代的计算工具，如机械式计算器、富勒1型计算尺等，记录了计算技术的进步和演变。','校园中心区域','/images/jisuan.png',NULL,'科技,历史,教育','计算工具陈列馆承载着深厚的科技文化内涵，是学校传承科学精神、弘扬创新文化的重要载体。馆内从远古到现代的计算工具展品，清晰展现了人类计算技术的发展脉络，体现了人类对效率和精确性的不懈追求；古代计算工具如算筹、算盘等，见证了中国古代科技的辉煌成就，彰显了中华民族的智慧与创造力；近现代计算工具的演变，则反映了科技革命对人类社会的深远影响。作为校园文化的重要组成部分，陈列馆不仅为师生提供了了解计算技术发展的窗口，更激励着他们秉持科学精神，勇于探索创新，为推动科技进步贡献力量。','开馆时间','[\"历史展示\", \"科普教育\", \"文化传承\", \"学术研究\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(7,'香涛林','香涛林是一片保存完好的原始生态林，以晚清中兴四大名臣之一、洋务运动代表人物张之洞的别号\"香涛\"而命名。1907年，张之洞创办\"湖北商业中学堂\"，此乃湖北经济学院的前身之一。此林设有张之洞雕塑、劝学篇雕塑、张之洞书法石刻等景观，一方面营造了良好的人文环境和学习氛围；另一方面勉励全校师生秉承张之洞\"中学为体，西学为用\"、\"经世致用\"等教育思想，奋发图强，振兴中华。','校园西侧','/images/xiangtaolin.png',NULL,'树林,历史,文化','香涛林承载着学校深厚的历史渊源和文化传承。以张之洞别号命名，既是对学校前身创办者的纪念，也是对其教育思想的传承与弘扬。林内的张之洞雕塑、劝学篇雕塑和书法石刻等景观，将自然生态与人文精神完美融合，营造了浓厚的历史文化氛围。香涛林不仅是校园内的绿色生态屏障，更是学校\"经世致用\"办学理念的重要载体，激励着师生们秉承先辈遗志，奋发图强，为国家和社会发展贡献智慧与力量。同时，这片原始生态林也体现了学校对自然环境的尊重与保护，彰显了人与自然和谐共生的发展理念。','全天开放','[\"历史文化\", \"生态景观\", \"人文教育\", \"散步休闲\", \"拍照打卡\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(8,'张之洞雕塑','张之洞雕塑位于香涛林入口，是一尊青铜铸像，以纪念张之洞在湖北商科教育领域的开创性贡献。雕塑背后的阶梯两侧刻有张之洞的书法作品，展现其独特的书法风格和文化修养，激励学子不断追求卓越。','香涛林入口','/images/zhangzhidong.png',NULL,'雕塑,历史,文化','张之洞雕塑作为学校的重要文化地标，承载着深厚的历史记忆与教育使命。青铜铸像不仅是对张之洞在湖北商科教育领域开创性贡献的纪念，更是对其\"中学为体，西学为用\"、\"经世致用\"等教育思想的传承与弘扬。雕塑背后的书法作品，展现了张之洞的文化修养与艺术造诣，为校园增添了浓厚的人文气息。作为香涛林的入口景观，张之洞雕塑起到了文化引领的作用，激励着全校师生秉承先辈遗志，奋发图强，在学术与实践中不断追求卓越，为国家和社会发展贡献智慧与力量。','全天开放','[\"文化地标\", \"拍照打卡\", \"历史纪念\", \"人文景观\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(9,'飞柳塘','飞柳塘位于教3楼东侧，因其四周种满了垂柳而得名。每当微风拂过，柳枝随风轻舞，柳叶飞扬，仿佛绿色的絮片在空中飞舞。池塘水面波光粼粼，与倒映的柳影相互辉映，形成了一幅宁静而优美的自然画卷。这里是校园中不可多得的静谧之地，适合师生散步、休憩，感受大自然的诗意与宁和。','教3楼东侧','/images/feiliutang.png',NULL,'水系,自然,休闲','飞柳塘承载着校园中独特的自然文化内涵。其得名于四周摇曳的垂柳，象征着灵动与生机；波光粼粼的水面与倒映的柳影，构成了一幅富有诗意的自然画卷，体现了中国传统园林中\"天人合一\"的美学理念。作为校园中的静谧之地，飞柳塘为师生提供了远离喧嚣、亲近自然的空间，有助于舒缓压力、激发灵感，是学校\"以人为本\"教育理念的体现。同时，飞柳塘也寓意着生命的活力与成长，鼓励师生在忙碌的学习工作中保持内心的宁静与诗意。','清晨或傍晚','[\"散步休憩\", \"拍照打卡\", \"自然景观\", \"宁静氛围\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(10,'钱币陈列馆','钱币陈列馆于2007年9月正式开放，展馆建筑面积440平方米，设有5个展区和14个版块。馆内收藏了2000余件中国各个历史时期的古钱币真品，展示了从先秦到现代的货币发展历程。馆内展品包括早期的贝币、战国时期的布币、刀币、蚁鼻钱和圜钱，秦汉时期的半两钱与五铢钱，以及唐代开元通宝、宋代年号钱和纸币\"交子\"等。此外，还有清代机制币、红军\"工字银元\"、民国纸币和五套人民币等，全面展现了中国钱币的历史变迁和文化内涵。陈列馆还展出外国货币和有价证券，成为校内外人士学习研究和科普教育的重要基地。','校园内','/images/coin.png',NULL,'展馆,历史,文化,科普','钱币陈列馆作为学校重要的文化教育基地，承载着丰富的历史文化内涵与教育价值。馆内2000余件中国各个历史时期的古钱币真品，不仅是货币发展的实物见证，更是中国历史变迁、经济发展和文化传承的重要载体。从先秦贝币到现代人民币，再到外国货币，完整展现了货币从实物交换到信用货币的演变历程，体现了人类经济文明的进步与发展。钱币上的文字、图案和工艺，反映了不同时期的政治、经济、文化和艺术水平，具有极高的历史价值和艺术价值。作为校内外人士学习研究和科普教育的重要基地，钱币陈列馆有助于提升师生的历史文化素养，培养其对经济金融的兴趣和理解，是学校\"厚德博学 经世济民\"校训精神的具体体现。','开馆时间','[\"历史展示\", \"科普教育\", \"学习研究\", \"文化传承\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(11,'孔圣园','孔圣园位于经世路与腾龙大道交汇处，中心矗立的孔子圣像由香港汤恩佳先生捐赠。圣像背后九根立柱上镌刻孔子的教育名言，体现孔子\"有教无类\"\"经邦济世\"\"因材施教\"的教育思想。\n\n孔圣园的修建为师生树立了瞻仰立德，修身好学的榜样，向师者传递自强不息、厚德载物、学为人师、德为世范；向莘莘学子传播共聆教勉、忠信崇德。','经世路与腾龙大道交汇处','/images/kong.png',NULL,'文化,儒家,教育,地标','孔圣园作为学校重要的文化地标，承载着深厚的儒家文化内涵与教育使命。中心矗立的孔子圣像，不仅是对儒家文化创始人的敬仰与纪念，更是学校传承中华优秀传统文化的重要象征。圣像背后九根立柱上的孔子教育名言，集中体现了\"有教无类\"\"经邦济世\"\"因材施教\"等核心教育思想，为师生提供了直观的文化熏陶与精神指引。孔圣园的修建，为师生树立了立德修身、好学向上的榜样，向师者传递\"自强不息、厚德载物、学为人师、德为世范\"的职业追求，向莘莘学子传播\"共聆教勉、忠信崇德\"的道德规范，是学校\"厚德博学 经世济民\"校训精神与儒家文化精髓的有机融合，有助于培养师生的人文素养与道德情操，推动中华优秀传统文化在校园中的传承与弘扬。','全天开放','[\"文化地标\", \"拍照打卡\", \"文化熏陶\", \"精神指引\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26'),(12,'银杏园（校友林）','银杏园，又称校友林，里面整齐排列着一行行由校友认养或认捐的银杏树，象征着校友与母校之间深厚的情谊。每逢秋季，金黄的银杏叶铺满地面，林中矗立着一块刻有\"校友林\"字样的石碑，代表着校友与母校之间不朽的精神纽带。校友林不仅为校园增添了一道独特的风景，也深刻体现了校友们对母校的支持与永恒的情感。','校园内','/images/yinxing.png.jpg',NULL,'树林,校友,自然,纪念','银杏园（校友林）作为学校重要的文化景观，承载着深厚的校友情怀与文化内涵。整齐排列的银杏树，象征着校友与母校之间深厚而持久的情谊，每一棵树都见证着校友的成长与母校的发展。秋季金黄的银杏叶，不仅是校园中美丽的自然景观，更是校友们青春岁月的象征与回忆。刻有\"校友林\"字样的石碑，代表着校友与母校之间不朽的精神纽带，体现了校友们对母校的归属感与认同感。作为校园文化的重要组成部分，校友林不仅为校园增添了独特的风景，更深刻体现了校友们对母校的支持与永恒的情感，是学校凝聚力与向心力的重要体现，激励着在校师生传承校友精神，努力奋进，为母校争光。','秋季','[\"观赏景观\", \"拍照打卡\", \"校友纪念\", \"文化传承\"]',NULL,'2026-03-04 21:38:26','2026-03-04 21:38:26');
/*!40000 ALTER TABLE `culture_spot` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `like_record`
--

DROP TABLE IF EXISTS `like_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `like_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `target_type` varchar(20) NOT NULL COMMENT '目标类型：post/comment',
  `target_id` bigint NOT NULL COMMENT '目标ID',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_user_target` (`user_id`,`target_type`,`target_id`),
  KEY `idx_target` (`target_type`,`target_id`)
) ENGINE=InnoDB AUTO_INCREMENT=85 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='点赞记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `like_record`
--

LOCK TABLES `like_record` WRITE;
/*!40000 ALTER TABLE `like_record` DISABLE KEYS */;
INSERT INTO `like_record` VALUES (7,1,'like',3,'2026-03-02 16:14:29'),(14,1,'like',6,'2026-03-02 16:15:17'),(29,1,'like',1,'2026-03-02 16:44:17'),(41,1,'post',1,'2026-03-04 20:00:03'),(43,1,'post',2,'2026-03-04 20:10:13'),(48,1,'post',9,'2026-03-04 20:32:02'),(77,1,'post',10,'2026-03-05 23:09:57'),(80,1,'post',12,'2026-03-07 21:47:31'),(81,1,'post',3,'2026-03-07 21:47:38'),(82,1,'post',4,'2026-03-07 21:47:39'),(84,1,'post',5,'2026-03-07 22:14:20');
/*!40000 ALTER TABLE `like_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `lost_found`
--

DROP TABLE IF EXISTS `lost_found`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `lost_found` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `type` varchar(20) NOT NULL COMMENT '类型：失物/招领',
  `title` varchar(100) NOT NULL COMMENT '标题',
  `description` text COMMENT '描述',
  `location` varchar(200) DEFAULT NULL COMMENT '地点',
  `contact` varchar(100) DEFAULT NULL COMMENT '联系方式',
  `images` text COMMENT '图片URL列表，JSON格式',
  `status` varchar(20) NOT NULL DEFAULT '丢失中' COMMENT '状态：丢失中/已找到/已认领',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_status` (`status`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='失物招领表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `lost_found`
--

LOCK TABLES `lost_found` WRITE;
/*!40000 ALTER TABLE `lost_found` DISABLE KEYS */;
INSERT INTO `lost_found` VALUES (1,1,'失物','都是固定','时间：2026-03-04\n电视狗','电视狗','狗电视 15271647021','[]','丢失中','2026-03-04 00:32:23','2026-03-04 00:32:23'),(2,1,'招领','被子','时间：2026-03-05\n时间：2026-03-05\n被子','j3-201','张三 18976654433','[\"http://localhost:8080/api/images/afdb2b80-e219-4215-b55a-c7f29a91ddd9.png\"]','已找到','2026-03-04 23:17:38','2026-03-04 23:18:32');
/*!40000 ALTER TABLE `lost_found` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `points_exchange`
--

DROP TABLE IF EXISTS `points_exchange`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `points_exchange` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `reward_id` bigint NOT NULL COMMENT '奖励ID',
  `points` int NOT NULL COMMENT '消耗积分',
  `status` varchar(20) DEFAULT '待处理' COMMENT '状态：待处理/已处理/已取消',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_reward_id` (`reward_id`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='积分兑换记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `points_exchange`
--

LOCK TABLES `points_exchange` WRITE;
/*!40000 ALTER TABLE `points_exchange` DISABLE KEYS */;
INSERT INTO `points_exchange` VALUES (1,1,7,150,'待处理','2026-03-04 23:30:45');
/*!40000 ALTER TABLE `points_exchange` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `points_record`
--

DROP TABLE IF EXISTS `points_record`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `points_record` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `action_type` varchar(50) NOT NULL COMMENT '操作类型',
  `points` int NOT NULL COMMENT '积分值',
  `description` varchar(200) DEFAULT NULL COMMENT '描述',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB AUTO_INCREMENT=72 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='积分记录表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `points_record`
--

LOCK TABLES `points_record` WRITE;
/*!40000 ALTER TABLE `points_record` DISABLE KEYS */;
INSERT INTO `points_record` VALUES (1,1,'每日签到',10,'每日签到','2026-02-26 22:59:03'),(2,1,'点赞内容',2,'点赞内容','2026-03-02 16:14:01'),(3,1,'点赞内容',2,'点赞内容','2026-03-02 16:14:03'),(4,1,'点赞内容',2,'点赞内容','2026-03-02 16:46:46'),(5,1,'点赞内容',2,'点赞内容','2026-03-02 16:58:41'),(6,1,'点赞内容',2,'点赞内容','2026-03-02 19:14:21'),(7,1,'评论互动',5,'评论互动','2026-03-02 19:14:47'),(8,1,'点赞内容',2,'点赞内容','2026-03-03 16:41:28'),(9,1,'点赞内容',2,'点赞内容','2026-03-03 19:01:47'),(10,1,'点赞内容',2,'点赞内容','2026-03-03 19:25:20'),(11,1,'发布游记',50,'发布游记','2026-03-03 19:26:49'),(12,1,'点赞内容',2,'点赞内容','2026-03-03 19:44:50'),(13,1,'点赞内容',2,'点赞内容','2026-03-03 20:03:24'),(14,1,'点赞内容',2,'点赞内容','2026-03-03 20:05:24'),(15,1,'点赞内容',2,'点赞内容','2026-03-03 20:05:38'),(16,1,'发布游记',50,'发布游记','2026-03-04 18:03:23'),(17,1,'点赞内容',2,'点赞内容','2026-03-04 18:51:41'),(18,1,'点赞内容',2,'点赞内容','2026-03-04 20:00:03'),(19,1,'点赞内容',2,'点赞内容','2026-03-04 20:09:46'),(20,1,'点赞内容',2,'点赞内容','2026-03-04 20:10:13'),(21,1,'点赞内容',2,'点赞内容','2026-03-04 20:28:07'),(22,1,'点赞内容',2,'点赞内容','2026-03-04 20:28:15'),(23,1,'点赞内容',2,'点赞内容','2026-03-04 20:28:49'),(24,1,'点赞内容',2,'点赞内容','2026-03-04 20:31:53'),(25,1,'点赞内容',2,'点赞内容','2026-03-04 20:32:02'),(26,1,'发布游记',50,'发布游记','2026-03-04 23:08:42'),(27,1,'点赞内容',2,'点赞内容','2026-03-04 23:10:00'),(28,1,'点赞内容',2,'点赞内容','2026-03-04 23:14:27'),(29,1,'积分兑换',-150,'兑换校园餐厅优惠券','2026-03-04 23:30:45'),(30,1,'点赞内容',2,'点赞内容','2026-03-05 00:05:29'),(31,1,'点赞内容',2,'点赞内容','2026-03-05 11:35:34'),(32,1,'点赞内容',2,'点赞内容','2026-03-05 11:37:39'),(33,1,'点赞内容',2,'点赞内容','2026-03-05 11:55:40'),(34,1,'点赞内容',2,'点赞内容','2026-03-05 12:00:10'),(35,1,'点赞内容',2,'点赞内容','2026-03-05 14:17:49'),(36,1,'评论互动',5,'评论互动','2026-03-05 15:00:09'),(37,1,'评论互动',5,'评论互动','2026-03-05 15:32:29'),(38,1,'评论互动',5,'评论互动','2026-03-05 15:35:09'),(39,1,'评论互动',5,'评论互动','2026-03-05 15:42:43'),(40,1,'点赞内容',2,'点赞内容','2026-03-05 21:56:08'),(41,1,'点赞内容',2,'点赞内容','2026-03-05 21:56:35'),(42,1,'点赞内容',2,'点赞内容','2026-03-05 21:56:52'),(43,1,'点赞内容',2,'点赞内容','2026-03-05 21:57:41'),(44,1,'点赞内容',2,'点赞内容','2026-03-05 21:57:43'),(45,1,'点赞内容',2,'点赞内容','2026-03-05 21:57:44'),(46,1,'点赞内容',2,'点赞内容','2026-03-05 22:31:34'),(47,1,'点赞内容',2,'点赞内容','2026-03-05 22:31:36'),(48,1,'点赞内容',2,'点赞内容','2026-03-05 22:31:41'),(49,1,'点赞内容',2,'点赞内容','2026-03-05 22:31:54'),(50,1,'点赞内容',2,'点赞内容','2026-03-05 22:31:58'),(51,1,'点赞内容',2,'点赞内容','2026-03-05 22:32:00'),(52,1,'点赞内容',2,'点赞内容','2026-03-05 22:32:03'),(53,1,'点赞内容',2,'点赞内容','2026-03-05 22:33:59'),(54,1,'点赞内容',2,'点赞内容','2026-03-05 22:36:32'),(55,1,'点赞内容',2,'点赞内容','2026-03-05 22:36:39'),(56,1,'点赞内容',2,'点赞内容','2026-03-05 22:52:17'),(57,1,'点赞内容',2,'点赞内容','2026-03-05 22:52:38'),(58,1,'点赞内容',2,'点赞内容','2026-03-05 22:56:34'),(59,1,'点赞内容',2,'点赞内容','2026-03-05 23:02:27'),(60,1,'点赞内容',2,'点赞内容','2026-03-05 23:09:57'),(61,1,'发布游记',50,'发布游记','2026-03-05 23:10:53'),(62,1,'每日签到',10,'每日签到','2026-03-05 23:21:36'),(63,1,'点赞内容',2,'点赞内容','2026-03-05 23:51:04'),(64,1,'评论互动',5,'评论互动','2026-03-05 23:51:22'),(65,1,'点赞内容',2,'点赞内容','2026-03-05 23:57:56'),(66,1,'每日签到',10,'每日签到','2026-03-06 14:11:01'),(67,1,'点赞内容',2,'点赞内容','2026-03-07 21:47:31'),(68,1,'点赞内容',2,'点赞内容','2026-03-07 21:47:38'),(69,1,'点赞内容',2,'点赞内容','2026-03-07 21:47:39'),(70,1,'点赞内容',2,'点赞内容','2026-03-07 21:47:40'),(71,1,'点赞内容',2,'点赞内容','2026-03-07 22:14:20');
/*!40000 ALTER TABLE `points_record` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `points_reward`
--

DROP TABLE IF EXISTS `points_reward`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `points_reward` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT 'ID',
  `name` varchar(100) NOT NULL COMMENT '奖励名称',
  `points` int NOT NULL COMMENT '所需积分',
  `description` varchar(500) DEFAULT NULL COMMENT '描述',
  `image` varchar(255) DEFAULT NULL COMMENT '图片URL',
  `stock` int DEFAULT '0' COMMENT '库存',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`),
  KEY `idx_points` (`points`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='积分兑换表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `points_reward`
--

LOCK TABLES `points_reward` WRITE;
/*!40000 ALTER TABLE `points_reward` DISABLE KEYS */;
INSERT INTO `points_reward` VALUES (1,'校园纪念品',500,'精美校园纪念品一份','/images/xiaohui.png',10,'2025-12-19 22:39:05'),(2,'专属头像框',300,'限时专属头像框','/images/xiaohui.png',999,'2025-12-19 22:39:05'),(3,'优先预约权',200,'优先预约校园活动','/images/xiaohui.png',999,'2025-12-19 22:39:05'),(4,'图书馆借阅特权',400,'延长借阅期限至30天','/images/book.png',50,'2025-12-19 22:39:05'),(5,'自习室优先使用权',250,'优先使用自习室座位','/images/book.png',100,'2025-12-19 22:39:05'),(6,'校园活动VIP门票',600,'校园大型活动VIP门票','/images/book.png',20,'2025-12-19 22:39:05'),(7,'校园餐厅优惠券',150,'校园餐厅8折优惠券','/images/book.png',199,'2025-12-19 22:39:05'),(8,'体育场馆免费券',180,'免费使用体育场馆2小时','/images/book.png',80,'2025-12-19 22:39:05');
/*!40000 ALTER TABLE `points_reward` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `post`
--

DROP TABLE IF EXISTS `post`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `post` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '帖子ID',
  `user_id` bigint NOT NULL COMMENT '用户ID',
  `type` varchar(20) NOT NULL COMMENT '类型：text/video/question',
  `title` varchar(200) DEFAULT NULL COMMENT '标题',
  `content` text COMMENT '内容',
  `images` text COMMENT '图片URL列表，JSON格式',
  `videos` text COMMENT '视频URL列表，JSON格式',
  `like_count` int DEFAULT '0' COMMENT '点赞数',
  `comment_count` int DEFAULT '0' COMMENT '评论数',
  `view_count` int DEFAULT '0' COMMENT '浏览数',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  KEY `idx_user_id` (`user_id`),
  KEY `idx_type` (`type`),
  KEY `idx_create_time` (`create_time`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='帖子表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `post`
--

LOCK TABLES `post` WRITE;
/*!40000 ALTER TABLE `post` DISABLE KEYS */;
INSERT INTO `post` VALUES (1,1,'text','校园美景分享','今天游览了校园，风景真的太美了！图书馆前的樱花大道特别漂亮，推荐大家来打卡！','[\"/images/zhixie_up.jpg\", \"/images/zhixie_kaifazhe.jpg\"]',NULL,13,3,171,'2026-02-26 14:42:43','2026-03-07 22:13:52'),(2,1,'video','校园生活vlog','记录我在校园的一天，从早上图书馆学习到下午的运动时光，充实又快乐！',NULL,'[\"/videos/campus_life.mp4\"]',29,8,348,'2026-02-26 11:42:43','2026-03-07 22:14:42'),(3,1,'question','请问图书馆几点开门？','明天想去图书馆自习，请问周末图书馆的开馆时间是什么时候？需要预约吗？',NULL,NULL,6,12,89,'2026-02-25 16:42:43','2026-03-07 21:47:38'),(4,1,'text','食堂美食推荐','二食堂的麻辣烫真的太好吃了！价格实惠，味道正宗，同学们一定要试试！','[\"/images/xiaohui.png\"]',NULL,46,15,568,'2026-02-25 16:42:43','2026-03-07 22:11:15'),(5,1,'text','校园活动预告','下周三学校将举办校园文化节，有各种精彩表演和美食摊位，大家记得来参加哦！','[\"/images/book.png\", \"/images/notes.png\", \"/images/hat.png\"]',NULL,68,24,897,'2026-02-24 16:42:43','2026-03-07 22:14:20'),(6,1,'video','毕业典礼精彩瞬间','分享昨天毕业典礼的一些精彩瞬间，祝所有毕业生前程似锦！',NULL,'[\"/videos/graduation.mp4\"]',156,45,2342,'2026-02-23 16:42:43','2026-03-07 22:11:29'),(7,1,'question','如何申请奖学金？','想了解一下学校奖学金的申请条件和流程，有知道的同学可以分享一下吗？',NULL,NULL,8,18,236,'2026-02-22 16:42:43','2026-03-07 22:14:56'),(8,1,'text','自习室占位问题','希望大家能文明使用自习室，不要用书本占座却长时间不来，影响其他同学学习。',NULL,NULL,34,56,447,'2026-02-21 16:42:43','2026-03-07 22:15:03'),(9,1,'text','校园风景','樱花好漂亮','[]','',1,0,6,'2026-03-03 19:26:49','2026-03-07 21:35:14'),(10,1,'text','天气','天气很好','[]','',1,0,60,'2026-03-04 18:03:23','2026-03-06 14:21:29'),(12,1,'text','咩咩咩咩','你你你你你你你那么','[\"http://tmp/TJ8e7wFZb0OG6672d8d1520a4cbeb4ad8864e25cc162.png\"]','',1,1,20,'2026-03-05 23:10:53','2026-03-07 21:47:31');
/*!40000 ALTER TABLE `post` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `school_history`
--

DROP TABLE IF EXISTS `school_history`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `school_history` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `title` varchar(200) NOT NULL COMMENT '标题',
  `content` text COMMENT '内容',
  `year` varchar(20) DEFAULT NULL COMMENT '年份',
  `period` varchar(50) DEFAULT NULL COMMENT '时期',
  `images` json DEFAULT NULL COMMENT '图片数组',
  `significance` text COMMENT '历史意义',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=10 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='校史知识库表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `school_history`
--

LOCK TABLES `school_history` WRITE;
/*!40000 ALTER TABLE `school_history` DISABLE KEYS */;
INSERT INTO `school_history` VALUES (1,'历史渊源','湖北经济学院的历史可追溯至1948年成立的江汉公学。学校在长期发展过程中，形成了深厚的办学底蕴和优良的教育传统，为后续发展奠定了坚实基础。','1948','初创时期','[\"https://cdnjson.com/images/2023/02/26/scenery_xiaoshi.jpg\"]','奠定了学校发展的历史基础','2026-03-04 21:38:26','2026-03-04 21:38:26'),(2,'合并组建','2002年，经教育部批准，湖北商业高等专科学校、武汉金融高等专科学校、湖北省计划管理干部学院三校合并组建湖北经济学院。这标志着学校进入了一个全新的发展阶段，办学实力和规模得到显著提升。','2002','合并组建','[]','实现了办学资源的优化整合','2026-03-04 21:38:26','2026-03-04 21:38:26'),(3,'发展壮大','合并组建后，学校在学科建设、人才培养、科学研究等方面取得了显著成就，逐步发展成为一所以经济学、管理学为主干，多学科协调发展的省属重点建设高校。','2010','快速发展','[]','提升了学校的综合实力和影响力','2026-03-04 21:38:26','2026-03-04 21:38:26'),(4,'精神传承','学校秉承\"厚德博学 经世济民\"的校训，致力于培养德智体美劳全面发展的应用型人才。多年来，学校在教育教学、科学研究、社会服务等方面取得了显著成就，为地方经济社会发展做出了积极贡献。','','精神传承','[]','形成了独特的校园文化精神','2026-03-04 21:38:26','2026-03-04 21:38:26'),(5,'学科建设','学校现有经济学、管理学、法学、文学、理学、工学、艺术学等7个学科门类，形成了以经济学、管理学为主干，多学科协调发展的学科体系。','2020','学科优化','[]','构建了完善的学科专业体系','2026-03-04 21:38:26','2026-03-04 21:38:26'),(6,'校园建设','学校不断改善办学条件，新建和改造了一批教学、实验、生活设施，校园环境更加优美，为师生提供了更好的学习生活环境。','2015','设施完善','[]','提升了办学条件和校园环境','2026-03-04 21:38:26','2026-03-04 21:38:26'),(7,'人才培养','学校坚持立德树人根本任务，深化教育教学改革，创新人才培养模式，培养了大批高素质应用型人才。','2018','质量提升','[]','提高了人才培养质量','2026-03-04 21:38:26','2026-03-04 21:38:26'),(8,'社会服务','学校积极服务地方经济社会发展，开展产学研合作，为区域经济发展提供了智力支持和人才保障。','2022','服务社会','[]','增强了社会服务能力','2026-03-04 21:38:26','2026-03-04 21:38:26');
/*!40000 ALTER TABLE `school_history` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `site`
--

DROP TABLE IF EXISTS `site`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `campus_id` bigint NOT NULL DEFAULT '1',
  `category_id` bigint NOT NULL COMMENT '分类ID',
  `name` varchar(100) NOT NULL COMMENT '地点名称',
  `aliases` varchar(100) DEFAULT NULL COMMENT '别名',
  `description` text COMMENT '地点描述',
  `latitude` decimal(10,7) DEFAULT NULL COMMENT '纬度',
  `longitude` decimal(10,7) DEFAULT NULL COMMENT '经度',
  `image` varchar(255) DEFAULT NULL COMMENT '图片URL',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  CONSTRAINT `site_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `site_category` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=63 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='地点表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `site`
--

LOCK TABLES `site` WRITE;
/*!40000 ALTER TABLE `site` DISABLE KEYS */;
INSERT INTO `site` VALUES (1,1,1,'教学楼1','教1','教学楼1',30.4187240,114.4390100,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(2,1,1,'教学楼2','教2','教学楼2',30.4189940,114.4403230,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(3,1,1,'教学楼3','教3','教学楼3',30.4200330,114.4401610,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(4,1,1,'教学楼4','教4','教学楼4',30.4154530,114.4355910,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(5,1,1,'教学楼5','教5','教学楼5',30.4150370,114.4341170,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(6,1,1,'实验楼1','实1','实验楼1',30.4162720,114.4372140,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(7,1,1,'实验楼2','实2','实验楼2',30.4166820,114.4383800,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(8,1,1,'群贤楼','教学楼群','主要教学区域，包含多个教学楼',30.4199700,114.4392180,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(9,1,1,'知行楼','综合楼','综合教学楼',30.4175840,114.4379080,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(10,1,1,'法商综合楼','法商楼','法商综合楼',30.4129280,114.4327790,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(11,1,1,'行政楼','办公楼','学校行政办公区域',30.4204050,114.4332270,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(12,1,1,'香帅楼','','香帅楼',30.4248250,114.4376840,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(13,1,1,'人文艺术楼','','人文艺术楼',30.4145190,114.4352540,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(14,1,2,'图书馆','藏书楼','学校图书馆，藏书丰富，环境优雅',30.4176900,114.4362730,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(15,1,3,'东门','东北一门','学校正大门，位于杨桥湖大道',30.4234630,114.4406210,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-07 13:55:25'),(16,1,3,'北大门','北门','学校北大门',30.4204510,114.4318670,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(17,1,3,'北二门','北门二','学校北二门',30.4170670,114.4281510,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(18,1,3,'东北门','东北二门','学校东北门',30.4228330,114.4414640,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-07 13:55:31'),(19,1,4,'大学生活动中心会议厅','大活','位于大学生活动中心',30.4179700,114.4341990,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-07 13:55:45'),(20,1,4,'笃行楼会议厅','报告厅','位于笃行楼',30.4117840,114.4319870,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(21,1,4,'行政楼会议厅','会议室','位于行政楼',30.4204050,114.4332270,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(22,1,4,'图书馆会议厅','报告厅','位于图书馆',30.4176900,114.4362730,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(23,1,5,'东区操场','东操','位于学校东区，与三清园仅一条马路之隔',30.4221650,114.4348920,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-07 13:56:01'),(24,1,5,'东区篮球场','篮球场','位于学校东区的室外篮球场',30.4215770,114.4338620,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(25,1,5,'东区网球场','网球场','位于学校东区的室外网球场',30.4225360,114.4358250,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(26,1,5,'东区足球场','足球场','位于学校东区的足球场',30.4233630,114.4359640,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(27,1,5,'西区操场','田径场','位于学校西区',30.4147630,114.4327330,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(28,1,5,'体育馆','室内体育馆','室内体育场馆，包含篮球场、羽毛球场等',30.4136660,114.4339510,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(29,1,6,'中心广场','主广场','学校中心广场，举办各类活动',30.4180460,114.4353680,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(30,1,7,'樱花谷','','樱花谷',30.4202060,114.4386640,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(31,1,7,'银杏园','','银杏园',30.4215010,114.4403740,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(32,1,7,'飞柳塘','','飞柳塘',30.4196880,114.4407160,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(33,1,7,'香涛林','','香涛林',30.4194650,114.4340310,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(34,1,7,'经世柱','','经世柱',30.4229530,114.4408170,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(35,1,7,'芳华林','','芳华林',30.4190870,114.4369600,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(36,1,7,'孔圣园','','孔圣园',30.4211920,114.4391600,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(37,1,8,'一粟堂','东区食堂','位于学校东区，靠近图书馆、教学楼群，与三清园相邻，是东区主要食堂之一',30.4213700,114.4363130,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(38,1,8,'三清园','非遗食堂、东区操场旁','与东区操场仅一条马路之隔，一楼为楚菜现代产业学院经营的楚菜非遗食品区',30.4207550,114.4344570,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(39,1,8,'五味轩','枫苑食堂','位于腾龙大道东侧，枫苑学生公寓1号楼北侧，靠近3号教学楼、飞柳塘',30.4204140,114.4419200,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(40,1,8,'七品居','西区食堂','位于学校西区，靠近腾龙大道、云南木桥，与九华厅相邻，是西区主要食堂之一',30.4166240,114.4296470,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(41,1,8,'九华厅','九华美食城、西区食堂','位于学校西区，靠近梅苑和竹苑学生公寓，在七品居旁边，两层结构，二楼美食种类丰富',30.4159600,114.4305260,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(42,1,9,'校医院','医务室','提供基本医疗服务',30.4172230,114.4288740,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(43,1,9,'心理咨询中心','','提供心理健康咨询服务',30.4201270,114.4401580,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(44,1,9,'学生事务中心','','学生事务办理中心',30.4173030,114.4344440,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(45,1,10,'枫苑菜鸟驿站','快递点','枫苑学生宿舍快递收发点',30.4202450,114.4436420,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(46,1,10,'东区菜鸟驿站','快递点','东区快递收发点',30.4223650,114.4370710,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(47,1,10,'西区菜鸟驿站','快递点','西区快递收发点',30.4161720,114.4313740,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(48,1,10,'顺丰快递','顺丰','顺丰快递服务点',30.4160980,114.4309120,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(49,1,10,'邮政快递','邮政','邮政快递服务点',30.4194020,114.4306550,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(50,1,10,'所客超市','','所客超市',30.4203930,114.4423930,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(51,1,10,'学府超市（三清园）','','位于三清园的学府超市',30.4208540,114.4347710,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(52,1,10,'学府超市（七品居）','','位于七品居的学府超市',30.4163490,114.4300750,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(53,1,10,'零食顽家','','零食店',30.4196900,114.4313070,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(54,1,10,'打印店','','文件打印复印服务',30.4221550,114.4369010,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(55,1,10,'自助打印机','','自助打印服务',30.4202520,114.4436410,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(56,1,11,'枫苑','学生宿舍','学生宿舍楼，靠近五味轩食堂',30.4200130,114.4424980,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(57,1,11,'桔苑','学生宿舍','学生宿舍楼',30.4209530,114.4370080,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(58,1,11,'栎苑','学生宿舍','学生宿舍楼',30.4208200,114.4356460,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(59,1,11,'梅苑','学生宿舍','学生宿舍楼，靠近九华厅',30.4170660,114.4324450,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(60,1,11,'竹苑','学生宿舍','学生宿舍楼，靠近九华厅',30.4176900,114.4308200,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(61,1,11,'桂苑','学生宿舍','学生宿舍楼',30.4129190,114.4309960,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-04 21:24:01'),(62,1,11,'汀兰苑','校内公寓','校内公寓楼',30.4147730,114.4287800,'/images/xiaohui.png','2026-03-04 21:24:01','2026-03-07 17:43:14');
/*!40000 ALTER TABLE `site` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `site_category`
--

DROP TABLE IF EXISTS `site_category`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `site_category` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `campus_id` bigint NOT NULL COMMENT '校区ID',
  `name` varchar(50) NOT NULL COMMENT '分类名称',
  `sort_order` int DEFAULT '0' COMMENT '排序号',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `campus_id` (`campus_id`),
  CONSTRAINT `site_category_ibfk_1` FOREIGN KEY (`campus_id`) REFERENCES `campus` (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='地点分类表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `site_category`
--

LOCK TABLES `site_category` WRITE;
/*!40000 ALTER TABLE `site_category` DISABLE KEYS */;
INSERT INTO `site_category` VALUES (1,1,'教学楼',1,'2026-03-04 21:24:01'),(2,1,'图书馆',2,'2026-03-04 21:24:01'),(3,1,'校门',3,'2026-03-04 21:24:01'),(4,1,'会议厅',4,'2026-03-04 21:24:01'),(5,1,'体育场馆',5,'2026-03-04 21:24:01'),(6,1,'广场',6,'2026-03-04 21:24:01'),(7,1,'风景',7,'2026-03-04 21:24:01'),(8,1,'食堂',8,'2026-03-04 21:24:01'),(9,1,'学生服务',9,'2026-03-04 21:24:01'),(10,1,'生活服务',10,'2026-03-04 21:24:01'),(11,1,'宿舍公寓',11,'2026-03-04 21:24:01');
/*!40000 ALTER TABLE `site_category` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `time_slot`
--

DROP TABLE IF EXISTS `time_slot`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `time_slot` (
  `id` bigint NOT NULL AUTO_INCREMENT,
  `time_range` varchar(20) NOT NULL COMMENT '时段名称，如 09:00-10:30',
  `start_time` time NOT NULL COMMENT '开始时间',
  `end_time` time NOT NULL COMMENT '结束时间',
  `capacity` int NOT NULL DEFAULT '30' COMMENT '总容量（最大可预约人数）',
  `sort_order` int DEFAULT '0' COMMENT '排序号',
  `enabled` tinyint(1) DEFAULT '1' COMMENT '是否启用',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP,
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='预约时段配置表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `time_slot`
--

LOCK TABLES `time_slot` WRITE;
/*!40000 ALTER TABLE `time_slot` DISABLE KEYS */;
INSERT INTO `time_slot` VALUES (1,'09:00-10:30','09:00:00','10:30:00',20,1,1,'2026-03-04 20:39:29','2026-03-04 20:39:29'),(2,'10:30-12:00','10:30:00','12:00:00',15,2,1,'2026-03-04 20:39:29','2026-03-04 20:39:29'),(3,'14:00-15:30','14:00:00','15:30:00',30,3,1,'2026-03-04 20:39:29','2026-03-04 20:39:29'),(4,'15:30-17:00','15:30:00','17:00:00',25,4,1,'2026-03-04 20:39:29','2026-03-04 20:39:29');
/*!40000 ALTER TABLE `time_slot` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `user`
--

DROP TABLE IF EXISTS `user`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!50503 SET character_set_client = utf8mb4 */;
CREATE TABLE `user` (
  `id` bigint NOT NULL AUTO_INCREMENT COMMENT '用户ID',
  `openid` varchar(100) NOT NULL COMMENT '微信openid',
  `nickname` varchar(50) DEFAULT NULL COMMENT '昵称',
  `avatar_url` varchar(255) DEFAULT NULL COMMENT '头像URL',
  `phone` varchar(20) DEFAULT NULL COMMENT '手机号',
  `create_time` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `update_time` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`),
  UNIQUE KEY `openid` (`openid`),
  KEY `idx_openid` (`openid`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `user`
--

LOCK TABLES `user` WRITE;
/*!40000 ALTER TABLE `user` DISABLE KEYS */;
INSERT INTO `user` VALUES (1,'oau1y1y1AyUx8LLtTYH-gFNKi7mU','  㫪','http://tmp/XgCtZ6H-YlDpbd6c1e4f1680e01d1c02527ba23cb2e1.jpeg','15271647021','2026-02-26 17:32:40','2026-03-07 14:55:57');
/*!40000 ALTER TABLE `user` ENABLE KEYS */;
UNLOCK TABLES;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-03-07 23:11:50
