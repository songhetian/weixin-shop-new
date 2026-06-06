# 部署与运维手册 - 微信小程序商城系统

本手册旨在指导开发者及运维人员快速完成项目的环境搭建、数据库初始化及三端（服务端、管理端、小程序端）的部署工作。

---

## 1. 系统要求
- Docker Engine >= 20.10.0
- Docker Compose >= 2.0.0
- Node.js >= 18.0.0 (开发环境)
- MySQL 8.0
- Redis 7.0

---

## 2. 环境准备
在项目根目录创建 `.env.docker` 文件（基于 `.env.example`），并根据生产/开发环境配置以下核心变量：

```bash
# 数据库配置
MYSQL_ROOT_PASSWORD=root123456
MYSQL_DATABASE=wechat_mall
MYSQL_USER=tianhesong
MYSQL_PASSWORD=123456
MYSQL_PORT=3306

# Redis 配置
REDIS_PORT=6379
REDIS_PASSWORD=123456

# 服务端口
SERVER_PORT=3000
```

---

## 3. 项目初始化与数据库操作

### 3.1 启动基础服务（数据库 + Redis）
在根目录下执行：
```bash
docker-compose up -d db redis
```

### 3.2 数据库迁移与初始化
系统使用 Prisma ORM 管理数据库。确保 `.env` 中的 `DATABASE_URL` 正确指向数据库。

1. **安装依赖**：
   ```bash
   cd server && npm install
   ```
2. **执行迁移与表结构同步**：
   ```bash
   npx prisma db push
   ```
3. **导入基础数据（可选）**：
   ```bash
   npx ts-node prisma/seed.ts
   ```

---

## 4. 全栈项目部署与启动

### 4.1 使用 Docker 一键部署（推荐）
包含服务端、管理端及所有基础设施，执行：
```bash
# 构建并启动所有服务
docker-compose up -d --build
```

### 4.2 开发模式启动（各端独立）
如果需要本地开发，请在根目录使用 `concurrently` 启动：
```bash
# 安装所有依赖
npm run install:all

# 启动全栈开发环境
npm run dev
```

各端独立启动命令：
- **服务端**：`cd server && npm run start:dev`
- **管理端**：`cd admin-web && npm run dev`
- **小程序端**：`cd miniprogram && npm run dev`

---

## 5. 日常运维操作

### 5.1 查看容器状态
```bash
docker-compose ps
```

### 5.2 查看日志
- 查看服务端日志：
  ```bash
  docker-compose logs -f server
  ```
- 查看数据库日志：
  ```bash
  docker-compose logs -f db
  ```

### 5.3 停止与清理
- **停止项目**：
  ```bash
  docker-compose stop
  ```
- **彻底关闭并删除容器**：
  ```bash
  docker-compose down
  ```
- **清理所有数据（谨慎操作）**：
  ```bash
  docker-compose down -v
  ```

---

## 6. 常见问题排查

1. **MySQL 连接失败**：检查 `.env.docker` 中的 `MYSQL_HOST` 是否设置为 `db`（对应 `docker-compose.yml` 中的服务名称）。
2. **构建报错 `not found`**：若 Docker 构建出现文件复制错误，请检查 Dockerfile 中的 `COPY` 路径是否匹配 `docker-compose.yml` 的 `context` 上下文。
3. **数据丢失**：Docker 容器删除后数据不丢失的前提是 `docker-compose.yml` 中配置了 `volumes` 持久化，请确保 `./mysql-data` 目录已挂载。
