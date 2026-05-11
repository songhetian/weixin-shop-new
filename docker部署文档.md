# Docker 部署文档

本文档旨在指导用户如何使用 Docker Compose 部署本应用，并说明如何通过 `.env` 文件管理配置，以实现无需手动修改 `docker-compose.yml` 文件即可进行部署。

## 1. Docker Compose 服务概览

项目使用 `docker-compose.yml` 文件定义了多个服务，以便在本地环境中轻松启动和管理应用所需的组件。主要服务包括：

*   **`db` (MySQL 数据库):** 提供了应用所需的数据存储。
*   **`redis` (Redis 缓存):** 用于实现缓存功能，提升性能。
*   **`server` (后端服务):** 运行应用的后端 API。

## 2. 配置管理：环境变量与 `.env` 文件

`docker-compose` 支持通过环境变量来配置服务。最常见的方式是使用项目根目录下的 `.env` 文件。当您运行 `docker-compose up` 命令时，Docker Compose 会自动查找并加载项目根目录下的 `.env` 文件中的键值对，并将这些变量注入到相应的服务环境中。

**重要提示:** 当前 `docker-compose.yml` 文件中的部分配置（如数据库密码、数据库名等）可能是硬编码的。为了实现完全通过 `.env` 文件配置，需要相应地修改 `docker-compose.yml` 文件，将硬编码的值替换为环境变量占位符（例如 `${VARIABLE_NAME}`）。本部署文档将基于 `.env` 文件可用于配置常见参数的场景进行说明。

## 3. 关键配置项（来自 `.env` 文件）

您可以通过创建或修改根目录下的 `.env` 文件来配置以下关键参数。这些参数的完整列表及默认值，请参考项目中的 `.env.example` 和 `server/.env.example` 文件。

### 3.1 数据库配置 (MySQL)

| 变量名                | 描述                                   | 示例值 (来自 `.env.example`) |
| :-------------------- | :------------------------------------- | :--------------------------- |
| `MYSQL_ROOT_PASSWORD` | MySQL root 用户密码                    | `root123456`                 |
| `MYSQL_DATABASE`      | 应用使用的数据库名称                   | `wechat_mall`                |
| `MYSQL_USER`          | 应用连接数据库的用户名                 | `wechat_mall`                |
| `MYSQL_PASSWORD`      | 应用连接数据库的用户密码               | `wechat_mall123`             |
| `MYSQL_PORT`          | MySQL 服务监听的端口                   | `3306`                       |

### 3.2 Redis 配置

| 变量名         | 描述                   | 示例值 (来自 `server/.env.example`) |
| :------------- | :--------------------- | :---------------------------------- |
| `REDIS_HOST`   | Redis 服务地址         | `redis` (Docker Compose 服务名)     |
| `REDIS_PORT`   | Redis 服务端口         | `6379`                              |
| `REDIS_PASSWORD` | Redis 密码             | `` (空表示无密码)                   |

### 3.3 后端服务配置

| 变量名               | 描述                                                         | 示例值 (来自 `.env.example` / `server/.env.example`) |
| :------------------- | :----------------------------------------------------------- | :------------------------------------------------- |
| `SERVER_PORT`        | 后端服务监听的端口                                           | `3000`                                             |
| `DATABASE_URL`       | 数据库连接字符串 (通常由上述 DB 变量动态生成)                  | `mysql://wechat_mall:wechat_mall123@db:3306/wechat_mall` |
| `JWT_SECRET`         | JWT 签名密钥                                                 | `your-super-secret-jwt-key-change-in-production`   |
| `WECHAT_APP_ID`      | 微信公众号/小程序 App ID                                     | ``                                                 |
| `WECHAT_APP_SECRET`  | 微信公众号/小程序 App Secret                                 | ``                                                 |
| `WECHAT_MCH_ID`      | 微信支付商户号                                               | ``                                                 |
| `WECHAT_API_KEY`     | 微信支付 API 密钥                                            | ``                                                 |
| `UPLOAD_PATH`        | 文件上传存储路径                                             | `./uploads`                                        |
| `NODE_ENV`           | 运行环境 (`development`, `production` 等)                    | `development`                                      |
| `API_PREFIX`         | API 路由前缀                                                 | `api/v1`                                           |
| ... (其他配置项)     | (参考 `server/.env.example` 和 `.env.example` 文件)          |                                                    |

## 4. 部署步骤

1.  **克隆项目:**
    ```bash
    git clone <your-repository-url>
    cd <your-repository-directory>
    ```

2.  **创建 `.env` 文件:**
    在项目根目录下创建一个名为 `.env` 的文件。您可以复制 `.env.example` 文件作为起点，然后根据您的实际部署环境修改其中的值。
    ```bash
    cp .env.example .env
    ```
    然后，编辑 `.env` 文件，填入或修改上述关键配置项的值。
    **示例 `.env` 文件内容 (请根据实际情况修改):**
    ```dotenv
    # Database Configuration
    MYSQL_ROOT_PASSWORD=your_mysql_root_password
    MYSQL_DATABASE=wechat_mall
    MYSQL_USER=wechat_mall
    MYSQL_PASSWORD=wechat_mall_password
    MYSQL_PORT=3306

    # Redis Configuration
    REDIS_HOST=redis
    REDIS_PORT=6379
    REDIS_PASSWORD=

    # Server Configuration
    SERVER_PORT=3000
    DATABASE_URL=mysql://wechat_mall:wechat_mall_password@db:3306/wechat_mall
    JWT_SECRET=your-super-secret-jwt-key-change-in-production
    NODE_ENV=development
    API_PREFIX=api/v1

    # WeChat Configuration (Example)
    # WECHAT_APP_ID=
    # WECHAT_APP_SECRET=
    # WECHAT_MCH_ID=
    # WECHAT_API_KEY=
    ```

3.  **启动 Docker 服务:**
    在项目根目录下（与 `docker-compose.yml` 文件同一目录），运行以下命令启动所有服务：
    ```bash
    docker-compose up -d
    ```
    `-d` 参数表示在后台运行。

4.  **验证部署:**
    *   检查 MySQL 数据库是否运行正常。
    *   检查 Redis 是否运行正常。
    *   访问后端服务 API (例如 `http://localhost:3000/api/v1/health`) 验证其是否响应。
    *   您可能需要单独部署前端应用（如 `admin-web`），并配置其指向后端 API 地址。

## 5. 注意事项

*   **`.env` 文件安全:** `.env` 文件包含敏感信息（如数据库密码、API 密钥），请确保不要将其提交到版本控制系统（如 Git）。通常 `.gitignore` 文件会包含 `.env` 模式。
*   **`.env.example`:** 项目中的 `.env.example` 文件是一个模板，用于指导您创建自己的 `.env` 文件。
*   **`docker-compose.yml` 修改:** 如需动态配置 `docker-compose.yml` 中硬编码的变量（例如 `MYSQL_ROOT_PASSWORD='123456'`），您需要修改 `docker-compose.yml` 文件，使用 `${VARIABLE_NAME}` 语法引用 `.env` 文件中的变量。
*   **日志查看:** 您可以使用 `docker-compose logs <service_name>` 命令查看特定服务的日志，例如 `docker-compose logs server`。
*   **停止服务:** 使用 `docker-compose down` 命令停止并移除所有由 `docker-compose up` 启动的服务。