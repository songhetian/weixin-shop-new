# 微信小程序商城 - 服务端

基于 NestJS + Fastify + Prisma + MySQL 开发的服务端 API。

## 技术栈

- **框架**: NestJS 10.x
- **HTTP 适配器**: Fastify
- **ORM**: Prisma
- **数据库**: MySQL 8.0
- **缓存**: Redis 7.0
- **认证**: JWT + Passport
- **语言**: TypeScript

## 开发

```bash
# 安装依赖
npm install

# 生成 Prisma Client
npm run prisma:generate

# 创建数据库迁移
npm run prisma:migrate

# 启动开发服务器
npm run start:dev

# 启动调试模式
npm run start:debug

# 代码检查
npm run lint

# 运行测试
npm run test

# 运行测试覆盖率
npm run test:cov
```

## 数据库管理

```bash
# 打开 Prisma Studio（数据库可视化工具）
npm run prisma:studio

# 推送 Schema 到数据库（开发环境）
npm run db:push

# 从数据库拉取 Schema
npm run db:pull

# 重置数据库
npm run prisma:reset

# 运行种子数据
npm run prisma:seed
```

## 构建

```bash
# 构建生产版本
npm run build

# 启动生产服务器
npm run start:prod
```

## API 文档

启动服务后访问 Swagger 文档：

- **开发环境**: http://localhost:3000/api/docs
- **生产环境**: 根据部署地址访问 `/api/docs`

## 功能模块

- **用户模块**: 用户注册、登录、身份认证
- **商品模块**: 商品 CRUD、SKU 管理、库存管理
- **订单模块**: 订单创建、支付、发货、取消
- **支付模块**: 微信支付对接
- **购物车模块**: 购物车 CRUD
- **优惠模块**: 优惠券、折扣规则
- **物流模块**: 快递公司、物流查询
- **售后模块**: 售后申请、审核、退款
- **权限模块**: RBAC 权限控制
- **统计模块**: 数据统计、报表

## 目录结构

```
server/
├── src/
│   ├── common/           # 公共模块
│   │   ├── prisma/      # Prisma 服务
│   │   └── redis/       # Redis 服务
│   ├── modules/          # 业务模块
│   ├── config/           # 配置文件
│   ├── app.module.ts    # 根模块
│   └── main.ts          # 入口文件
├── prisma/
│   └── schema.prisma    # 数据库 Schema
├── test/                 # 测试文件
├── package.json
├── tsconfig.json
└── README.md
```

## 环境变量

复制 `.env.example` 为 `.env` 并配置：

```env
# 数据库
DATABASE_URL="mysql://user:password@localhost:3306/wechat_mall"

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=

# JWT
JWT_SECRET=your-secret-key

# 微信
WECHAT_APP_ID=
WECHAT_APP_SECRET=
WECHAT_MCH_ID=
WECHAT_API_KEY=
```

## 注意事项

1. 确保 MySQL 和 Redis 服务已启动
2. 首次运行需要执行数据库迁移
3. 生产环境务必修改 JWT_SECRET
4. 确保 Node.js 版本 >= 18.0.0
