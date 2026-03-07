# 经慧导

 本仓库包含：

 - `静态项目/`：微信小程序前端（原生小程序），面向湖北经济学院游客/师生的校园导览服务
 - `background/`：后端服务（Spring Boot 3 + MyBatis + MySQL）
 - `admin/`：管理后台（Vue3 + Vite），用于预约审核、地点/文化等数据维护

 ## 目录结构

- `静态项目/`
  - 小程序源码与资源（页面、分包、`utils/api.js` 等）
 - `background/`
   - Java 后端源码、数据库脚本、启动脚本
 - `admin/`
   - 管理后台（可选），用于内容/数据维护
  - `test_booking.json`
    - 测试数据（如有使用）

## 环境要求

- 前端：微信开发者工具（建议最新稳定版）
- 后端：
  - JDK 17+
  - Maven 3.6+
  - MySQL 8.0+

 ## 快速开始（后端）

后端默认：

- 端口：`8080`
- Context Path：`/api`
- 例：接口地址 `http://localhost:8080/api/points/rewards`

 ### 1) 初始化数据库

 - 创建数据库：`campus_tour`
  - 结构脚本（仅建表，给 `init_database.bat` 使用）：`background/temp_schema.sql`
  - 完整脚本（表结构 + 示例数据 + `admin_user` 表，推荐）：`background/campus_tour_fixed.sql`
  - 最新导出脚本（含完整数据）：`background/src/main/resources/db/campus_tour_export_20260307.sql`

如果你需要把当前数据库数据导出为 SQL，请使用 `mysqldump` 自行导出。

你也可以使用仓库提供的脚本（Windows）：

- `background/init_database.bat`

 ### 2) 配置环境变量（推荐）

后端 `background/src/main/resources/application.yml` 使用环境变量读取敏感配置：

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `WECHAT_APPID`
- `WECHAT_SECRET`
- `JWT_SECRET`（生产环境务必设置）

仓库提供：

- `background/.env.example`

你可以复制为 `.env` 后再启动（`start.bat` 会尝试加载 `.env`）：

- `background/.env`

 ### 3) 启动后端

方式一（推荐）：

- 双击：`background/start.bat`

方式二：

- 在 `background/` 目录执行：
  - `mvn spring-boot:run`

启动成功后，访问：

- `http://localhost:8080/api/points/rewards`

 ### 4) 静态资源 / 图片访问

后端文件上传默认保存到：

- `background/images/`（配置为 `file.upload-path: ./images`）

并通过 Spring ResourceHandler 暴露：

- 访问路径：`/api/images/**`
- 例：`http://localhost:8080/api/images/<filename>`

## 快速开始（前端：微信小程序）

### 1) 导入项目

在微信开发者工具：

- 选择“导入项目”
- 选择目录：`校园导览2/静态项目`

 ### 2) 配置后端 Base URL

前端请求基于：`静态项目/utils/api_config.js`

- `DEV_API_BASE_URL` 默认是 `http://localhost:8080/api`

注意：真机调试时 `localhost` 指向手机本机，需要改成你电脑局域网 IP，例如：

- `http://192.168.1.100:8080/api`

 ### 3) 微信开发者工具建议

  - 详情 -> 本地设置
    - 勾选“不校验合法域名、web-view（业务域名）、TLS 版本以及 HTTPS 证书”（联调阶段）

## 天气功能说明

首页天气数据由小程序端在 `pages/home/home.js` 里通过 `wx.request` 直接调用和风天气（QWeather）接口获取：

- 接口：`https://devapi.qweather.com/v7/weather/now`
- 参数：`location`（经纬度）、`key`（API Key）

说明：该功能**不经过本项目后端**。

## 接口文档

- 详见：`接口文档.md`（涵盖小程序端 + 管理后台全部对外接口）

## 启动指南

- 详见：`启动指南.md`（后端 + 小程序端从零部署与联调步骤）

## 管理后台（可选）

管理后台位于 `admin/`：

- 安装依赖：`npm install`
- 启动：`npm run dev`（默认端口 `5173`）

代理说明见：`admin/README.md`

管理后台开发联调说明：

- `admin/vite.config.ts` 已将 `/api` 代理到 `http://localhost:8080`
- 因此前端调用 `/api/admin/**` 会转发到后端 `/api/admin/**`

管理后台鉴权说明：

- 登录：`POST /api/admin/auth/login`
- 登录成功后需要在请求头携带 `Authorization: Bearer <token>`
- 后端会从 token 解析 `adminId` 并注入为请求头，供 Controller 校验登录

默认管理员账号：

- 首次启动后端时，若数据库 `admin_user` 表为空，会自动创建默认管理员
- 默认用户名/密码可通过环境变量覆盖（见 `background/src/main/resources/application.yml: admin.bootstrap`）

管理后台模块（当前实现）：

- 仪表盘（数据概览 + 待审核预约快捷列表）
- 预约审核
- 用户管理（普通用户 `user` 表：列表/编辑/删除）
- 地点分类管理
- 地点管理
- 校史管理
- 文化特色管理

## 鉴权与登录（重要）

- 登录接口返回 `token`（JWT）与 `userId`
- 前端 `utils/api.js` 会自动在请求头注入：
  - `Authorization: Bearer <token>`（若本地有 token）
  - `userId: <userId>`（若本地有 userId）

后端也实现了兼容逻辑：

- 若仅传 `Authorization: Bearer <token>`
- 服务端会解析 token，并在服务端链路中“注入”为 `userId` 请求头供 Controller 使用

## WebSocket 实时通信

后端提供两套 WebSocket 端点：

- **STOMP WebSocket**：`ws://localhost:8080/api/ws` - 用于实时推送帖子互动数据变化
- **原生 WebSocket**：`ws://localhost:8080/api/ws/counts` - 计数推送通道

详见 `接口文档.md` 第6章。

## 文档维护说明

本仓库历史上在 `静态项目/API接口文档.md` 和 `background/README.md` 均存在接口说明；本次在仓库根目录提供统一版本（以当前代码为准）。
