# 微信小程序商城系统

基于三端分离架构的微信小程序商城系统，包含服务端、管理端网页和小程序端。

## 技术栈

### 服务端 (Server)
- **框架**: NestJS 10.x + Fastify
- **ORM**: Prisma
- **数据库**: MySQL 8.0
- **缓存**: Redis 7.0
- **语言**: TypeScript

### 管理端网页 (Admin Web)
- **框架**: React 18 + Ant Design Pro
- **UI 组件**: Ant Design 5.x
- **构建工具**: UmiJS 4.x
- **语言**: TypeScript

### 小程序端 (Miniprogram)
- **框架**: UniApp 3.x (Vue 3)
- **UI 组件**: NutUI 4.x
- **状态管理**: Pinia
- **构建工具**: Vite
- **语言**: TypeScript

## 项目结构

```
wechat-mall-system/
├── server/                 # 服务端
│   ├── src/               # 源代码
│   ├── prisma/            # 数据库 Schema
│   ├── package.json
│   ├── tsconfig.json
│   └── Dockerfile
├── admin-web/             # 管理端网页
│   ├── src/               # 源代码
│   ├── package.json
│   ├── tsconfig.json
│   ├── Dockerfile
│   └── nginx.conf
├── miniprogram/           # 小程序端
│   ├── src/               # 源代码
│   ├── package.json
│   ├── tsconfig.json
│   └── vite.config.ts
├── docker-compose.yml     # Docker Compose 配置
├── .env.example           # 环境变量示例
├── package.json           # Monorepo 根配置
└── README.md
```

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0
- Docker & Docker Compose (用于容器化部署)

### 安装依赖

```bash
# 安装所有项目依赖
npm install
```

### 开发模式

```bash
# 启动所有服务（服务端 + 管理端 + 小程序端）
npm run dev

# 单独启动服务端
npm run dev:server

# 单独启动管理端
npm run dev:admin

# 单独启动小程序端
npm run dev:mini
```

### 构建

```bash
# 构建所有项目
npm run build

# 单独构建服务端
npm run build:server

# 单独构建管理端
npm run build:admin

# 单独构建小程序端
npm run build:mini
```

### 代码规范

```bash
# 检查所有项目代码
npm run lint

# 格式化所有代码
npm run format

# 检查代码格式
npm run format:check
```

## Docker 部署

### 一键部署

```bash
# 复制环境变量文件
cp .env.example .env

# 编辑 .env 文件，配置数据库密码、JWT 密钥等

# 启动所有服务
npm run docker:up

# 停止所有服务
npm run docker:down

# 重新构建并启动
npm run docker:build
```

### 服务访问

- **服务端 API**: http://localhost:3000
- **管理端网页**: http://localhost:8080
- **MySQL**: localhost:3306
- **Redis**: localhost:6379

## 开发指南

### 服务端开发

```bash
cd server

# 生成 Prisma Client
npm run prisma:generate

# 创建数据库迁移
npm run prisma:migrate

# 打开 Prisma Studio
npm run prisma:studio

# 运行测试
npm run test
```

### 管理端开发

```bash
cd admin-web

# 启动开发服务器
npm run dev

# 构建生产版本
npm run build

# 分析构建产物
npm run analyze
```

### 小程序端开发

```bash
cd miniprogram

# 启动 H5 开发
npm run dev:h5

# 启动微信小程序开发
npm run dev:mp-weixin

# 构建微信小程序
npm run build:mp-weixin
```

**注意**: 开发微信小程序时，需要使用微信开发者工具导入 `unpackage/dist/dev/mp-weixin` 目录。

## 环境变量配置

复制 `.env.example` 为 `.env` 并配置以下变量：

```env
# MySQL 配置
MYSQL_ROOT_PASSWORD=root123456
MYSQL_DATABASE=wechat_mall
MYSQL_USER=wechat_mall
MYSQL_PASSWORD=wechat_mall123

# Redis 配置
REDIS_PASSWORD=redis123456

# JWT 配置
JWT_SECRET=your-secret-key-change-in-production

# 微信配置
WECHAT_APP_ID=your-wechat-app-id
WECHAT_APP_SECRET=your-wechat-app-secret
WECHAT_MCH_ID=your-wechat-mch-id
WECHAT_API_KEY=your-wechat-api-key
```

## 代码规范

项目使用统一的代码规范配置：

- **ESLint**: 代码质量检查
- **Prettier**: 代码格式化
- **TypeScript**: 类型检查
- **Husky**: Git Hooks
- **Lint-staged**: 提交前代码检查

## 贡献指南

1. Fork 本仓库
2. 创建特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 开启 Pull Request

## 许可证

MIT License

## 联系方式

- 项目地址: [GitHub Repository]
- 问题反馈: [GitHub Issues]

---

**WeChat Mall System Team**
