# 部署指南 (Deployment Guide)

本系统由 NestJS (后端)、UmiJS (管理后台) 和 UniApp (小程序) 组成。

## 1. 环境依赖
- Node.js >= 18.0.0
- Docker & Docker Compose
- MySQL >= 8.0
- Redis >= 6.0

## 2. 环境配置
请在根目录及各个子目录下分别创建 `.env` 文件（参考 `.env.example`）：

- **项目根目录**: `docker-compose.yml` 依赖的配置文件
- **server/ .env**: 数据库、Redis、JWT 及第三方 API (微信/快递) 配置
- **admin-web/ .env**: 配置后端 API 地址

## 3. 部署步骤

### 3.1 基础设施启动
推荐使用 Docker 进行容器化部署：
```bash
docker-compose up -d
```
这将自动启动 MySQL 和 Redis 服务。

### 3.2 后端部署
```bash
cd server
npm install
npm run build
npm run start:prod
```

### 3.3 管理后台部署
```bash
cd admin-web
npm install
npm run build
# 将 dist 目录下的文件部署至 Nginx
```

### 3.4 小程序部署
使用 HBuilderX 或 CLI 工具导入 `miniprogram` 目录：
```bash
cd miniprogram
npm install
npm run build:mp-weixin
```
然后在微信开发者工具中预览或上传。

## 4. 开发模式指令
在项目根目录下，提供了一键开发模式，会自动启动全栈环境：
```bash
npm run dev
```
此命令将启动 `docker-compose` 基础设施并并行运行各端开发服务。
