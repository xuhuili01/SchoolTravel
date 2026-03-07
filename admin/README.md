# 校园导览管理后台

与 `background/` 同级的 Vue3 + Vite 管理端系统。

## 技术栈

- **前端**: Vue 3 + TypeScript + Vite + TailwindCSS + Pinia + Vue Router
- **后端**: Spring Boot + MyBatis + JWT + BCrypt

## 项目结构

```
admin/
├── src/
│   ├── api/          # API 接口封装
│   ├── layouts/      # 布局组件
│   ├── router/       # 路由配置
│   ├── stores/       # Pinia 状态管理
│   ├── utils/        # 工具函数
│   ├── views/        # 页面视图
│   ├── App.vue       # 根组件
│   ├── main.ts       # 入口文件
│   └── styles.css    # 全局样式
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## 功能模块

- **仪表盘**: 系统概览
- **预约审核**: 预约列表、状态管理（待审核/已通过/已完成/已取消）
- **分类管理**: 地点分类的增删改查
- **地点管理**: 地点信息的增删改查
- **校史管理**: 校史内容的增删改查
- **文化特色**: 校园文化特色的增删改查

## 开发环境配置

```bash
# 安装依赖
npm install

# 启动开发服务器（端口 5173）
npm run dev

# 构建生产环境
npm run build
```

## 联调配置

Vite 配置文件 `vite.config.ts` 已配置代理：

```ts
proxy: {
  '/api': {
    target: 'http://localhost:8080',
    changeOrigin: true
  }
}
```

前端请求 `/api/**` 会自动转发到后端 `http://localhost:8080`

## 默认登录账号

首次启动后端时，若 `admin_user` 表为空，会自动创建默认管理员：

- **用户名**: `admin`
- **密码**: `admin123456`

可在 `background/.env` 中通过环境变量修改：

```
ADMIN_BOOTSTRAP_USERNAME=admin
ADMIN_BOOTSTRAP_PASSWORD=your_password
```

## API 接口前缀

所有管理端接口均以 `/api/admin/**` 开头，受 `AdminJwtFilter` 保护，需要在请求头中携带：

```
Authorization: Bearer <token>
```

## 后端数据库表

新增的 `admin_user` 表结构：

```sql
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='管理员账号表';
```

## 启动步骤

### 1. 启动后端

```bash
cd d:\校园导览2\background

# 确保数据库已执行 admin_user 表的 SQL
# 启动 Spring Boot 应用（端口 8080）
```

### 2. 启动前端

```bash
cd d:\校园导览2\admin
npm run dev
```

### 3. 访问管理后台

打开浏览器访问: `http://localhost:5173`

登录后可以看到仪表盘和各个管理模块。

## 注意事项

1. 确保后端 `application.yml` 中 JWT 配置正确
2. 确保数据库已创建 `admin_user` 表
3. 前端通过代理访问后端，不需要额外配置 CORS
