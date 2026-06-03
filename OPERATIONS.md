# 运维操作手册 (Operations Manual)

本文档汇总了项目维护、数据库操作及 Docker 环境管理的常用指令。

## 1. 环境配置说明 (`.env`)

本项目采用多级环境变量管理。`docker-compose` 和后端服务均通过 `.env` 文件读取配置。

| 环境变量 | 说明 | 是否必须 |
| :--- | :--- | :--- |
| `DATABASE_URL` | 数据库连接字符串 (e.g. mysql://user:pass@host:3306/db) | 是 |
| `REDIS_HOST/PORT` | Redis 服务连接信息 | 是 |
| `JWT_SECRET` | 生产环境必须更换，用于签发 Token | 是 |
| `PORT` | 后端服务端口 (默认 9000) | 否 |
| `API_PREFIX` | API 前缀路径 (默认 api/v1) | 否 |
| `WECHAT_APP_ID/SECRET` | 微信开放平台相关配置，用于小程序登录与支付 | 是 |
| `CORS_ORIGIN` | 允许跨域的后端地址 (多个用逗号隔开) | 是 |

**注意**：`docker-compose.yml` 中定义的 `environment` 变量直接覆盖宿主机的配置，建议在根目录统一维护一份 `.env` 文件供 `docker-compose` 读取。

---

## 2. Docker 管理指令

在项目根目录下运行：

- **启动所有基础服务 (DB, Redis)**:
  ```bash
  npm run docker:up
  ```
- **停止并移除容器**:
  ```bash
  npm run docker:down
  ```
- **仅启动数据库与 Redis**:
  ```bash
  npm run docker:dev
  ```

---

## 3. 数据库维护指令 (进入 `server` 目录运行)

所有数据库迁移和填充操作均在 `server` 目录下执行：

- **同步 Schema 到数据库**:
  ```bash
  # 开发模式推荐 (快速同步)
  npm run db:push
  
  # 生产模式推荐 (使用 Migration 管理)
  npm run prisma:deploy
  ```
- **填充基础数据 (Seed)**:
  ```bash
  npm run prisma:seed
  ```
- **重置数据库 (清空数据)**:
  ```bash
  npm run prisma:reset
  ```
- **数据库可视化工具**:
  ```bash
  npm run prisma:studio
  ```

---

## 4. 全栈开发指令

在项目根目录下，使用 Concurrently 并行启动所有服务：

```bash
# 一键启动 (后端 + 管理后台 + 小程序端开发服务)
npm run dev
```

如需单独运行，可参考 `package.json` 中的 script 定义：
- `npm run dev:server` (后端)
- `npm run dev:admin` (管理后台)
- `npm run dev:mini` (小程序端)
