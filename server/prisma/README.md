# 数据库 Schema 说明

## 概述

本项目使用 Prisma ORM 管理数据库，包含 **56 张表**，覆盖电商系统的所有核心功能和扩展功能。

## 数据库表分类

### 1. 用户相关模型 (3 tables)
- `customers` - 小程序用户表（外部用户 + 内部员工）
- `admins` - 管理员表
- `roles` - 角色表（RBAC）

### 2. 商品相关模型 (3 tables)
- `categories` - 商品分类表
- `products` - 商品表
- `product_skus` - 商品 SKU 表

### 3. 订单相关模型 (2 tables)
- `orders` - 订单表
- `order_items` - 订单商品表

### 4. 支付相关模型 (1 table)
- `payments` - 支付记录表

### 5. 物流相关模型 (4 tables)
- `addresses` - 收货地址表
- `express_companies` - 快递公司表
- `shipments` - 物流信息表
- `shipping_templates` - 运费模板表

### 6. 营销相关模型 (5 tables)
- `coupons` - 优惠券表
- `customer_coupons` - 用户优惠券表
- `discount_rules` - 折扣规则表
- `home_configs` - 首页配置表

### 7. 售后相关模型 (1 table)
- `after_sales` - 售后申请表

### 8. 购物车相关模型 (2 tables)
- `carts` - 购物车表
- `cart_items` - 购物车商品表

### 9. 系统相关模型 (1 table)
- `operation_logs` - 操作日志表

### 10. 库存管理相关模型 (6 tables)
- `inventory_logs` - 库存日志表
- `stock_alert_history` - 库存预警历史表
- `warehouse_locations` - 仓库位置表
- `warehouses` - 仓库表
- `stock_transfers` - 库存调拨表
- `stock_adjustments` - 库存调整表

### 11. 通知系统相关模型 (3 tables)
- `notifications` - 通知表
- `notification_templates` - 通知模板表
- `notification_logs` - 通知日志表

### 12. 内容管理相关模型 (5 tables)
- `articles` - 文章表
- `article_categories` - 文章分类表
- `banners` - 横幅广告表
- `custom_pages` - 自定义页面表
- `media_library` - 媒体库表

### 13. 商品批量操作相关模型 (3 tables)
- `import_tasks` - 导入任务表
- `import_logs` - 导入日志表
- `export_tasks` - 导出任务表

### 14. 数据分析相关模型 (5 tables)
- `user_behaviors` - 用户行为记录表
- `product_views` - 商品浏览记录表
- `search_logs` - 搜索日志表
- `conversion_funnels` - 转化漏斗数据表
- `dashboard_stats` - 数据大屏统计表

### 15. 财务管理相关模型 (5 tables)
- `invoices` - 发票表
- `settlements` - 结算表
- `account_balances` - 账户余额表
- `transaction_records` - 交易记录表
- `refund_records` - 退款记录表

### 16. 营销扩展相关模型 (10 tables)
- `points` - 积分表
- `member_levels` - 会员等级表
- `point_rules` - 积分规则表
- `point_transactions` - 积分交易表
- `gift_cards` - 礼品卡表
- `gift_card_transactions` - 礼品卡交易表
- `product_recommendations` - 商品推荐表
- `user_tags` - 用户标签表
- `marketing_campaigns` - 营销活动表
- `campaign_participations` - 活动参与记录表

### 17. 商品销售统计 (1 table)
- `product_sales_statistics` - 商品销售统计表

**总计: 56 张表**

## 数据库初始化

### 前置条件

1. 确保 MySQL 8.0 已安装并运行
2. 确保 Node.js 和 npm 已安装
3. 配置 `.env` 文件中的数据库连接信息

### 初始化步骤

#### 1. 生成 Prisma Client

```bash
cd server
npm run prisma:generate
```

#### 2. 创建数据库迁移

```bash
npm run prisma:migrate
```

或者使用命名迁移：

```bash
npx prisma migrate dev --name init-complete-schema
```

#### 3. 执行数据库迁移

```bash
npm run prisma:deploy
```

#### 4. 初始化基础数据

```bash
npm run prisma:seed
```

或者：

```bash
npx prisma db seed
```

### 基础数据说明

种子脚本会自动创建以下基础数据：

#### 1. 默认角色
- **管理员**: 拥有所有权限
- **运营**: 负责商品、营销、订单管理
- **财务**: 负责订单对账、发票管理

#### 2. 默认管理员账号
- 邮箱: `admin@wechatmall.com`
- 密码: `admin123456`
- ⚠️ **请在生产环境中立即修改默认密码！**

#### 3. 商品分类
- 数码电器（手机通讯、电脑办公、家用电器）
- 服装鞋包（男装、女装、鞋靴）
- 食品生鲜（水果蔬菜、肉禽蛋奶、休闲零食）
- 美妆个护（面部护肤、彩妆香水、个人护理）
- 家居生活（家具、家纺、厨具）

#### 4. 快递公司
- 中通快递、圆通快递、韵达快递、顺丰速运
- 申通快递、百世快递、邮政EMS、京东物流

#### 5. 运费模板
- 默认运费模板（满99元包邮）

#### 6. 会员等级
- 青铜会员（0-999积分）
- 白银会员（1000-4999积分，98折）
- 黄金会员（5000-19999积分，95折）
- 钻石会员（20000+积分，9折）

#### 7. 积分规则
- 下单奖励（每消费1元获得1积分）
- 注册奖励（新用户注册送100积分）
- 每日签到（每日签到获得10积分）

#### 8. 通知模板
- 订单支付成功
- 订单发货通知
- 售后审核通过
- 库存预警
- 优惠券到期提醒

#### 9. 文章分类
- 公司动态、行业资讯、使用指南、常见问题

#### 10. 账户余额
- 主账户、冻结资金账户

## 常用命令

### 查看数据库

```bash
npm run prisma:studio
```

### 重置数据库

```bash
npm run prisma:reset
```

⚠️ **警告**: 此命令会删除所有数据并重新运行迁移和种子脚本！

### 推送 Schema 变更（开发环境）

```bash
npm run db:push
```

### 从数据库拉取 Schema

```bash
npm run db:pull
```

### 格式化 Schema 文件

```bash
npx prisma format
```

## 索引设计

为提升查询性能，在以下字段上创建了索引：

| 表名 | 索引字段 | 索引类型 | 说明 |
|------|----------|----------|------|
| customers | phone | UNIQUE | 手机号登录 |
| customers | is_internal | INDEX | 用户身份筛选 |
| products | category_id | INDEX | 按分类查询 |
| products | status | INDEX | 按状态筛选 |
| orders | customer_id | INDEX | 用户订单查询 |
| orders | order_no | UNIQUE | 订单号查询 |
| orders | status | INDEX | 订单状态筛选 |
| orders | created_at | INDEX | 按时间排序 |

更多索引详见 `schema.prisma` 文件中的 `@@index` 定义。

## 数据完整性约束

1. **外键约束**: 所有关联关系使用外键约束，确保数据一致性
2. **级联删除**: 用户删除时级联删除地址、购物车等关联数据
3. **软删除**: 商品、用户等核心数据使用软删除（deletedAt 字段）
4. **唯一约束**: 手机号、邮箱、订单号等字段设置唯一约束
5. **非空约束**: 关键字段（如商品名称、价格）设置非空约束

## 注意事项

1. **生产环境部署**:
   - 使用 `prisma migrate deploy` 而不是 `prisma migrate dev`
   - 不要在生产环境运行 `prisma db push`
   - 确保备份数据库后再执行迁移

2. **性能优化**:
   - 定期分析慢查询并优化索引
   - 对大表进行分区（如订单表、日志表）
   - 使用 Redis 缓存高频访问数据

3. **数据安全**:
   - 定期备份数据库
   - 使用强密码并定期更换
   - 限制数据库访问权限
   - 加密敏感数据（密码、支付信息）

4. **监控告警**:
   - 监控数据库连接数
   - 监控慢查询
   - 监控磁盘空间使用率
   - 设置库存预警、订单异常告警

## 故障排查

### 迁移失败

如果迁移失败，可以尝试：

1. 检查数据库连接配置
2. 查看迁移日志：`prisma/migrations/`
3. 手动回滚迁移：删除失败的迁移文件夹
4. 重新运行迁移

### 种子脚本失败

如果种子脚本失败，可以尝试：

1. 检查数据库是否已存在相同数据
2. 查看错误日志
3. 手动清理冲突数据
4. 重新运行种子脚本

### 连接超时

如果出现连接超时，可以尝试：

1. 检查 MySQL 服务是否运行
2. 检查防火墙设置
3. 增加连接超时时间
4. 检查数据库连接池配置

## 参考资料

- [Prisma 官方文档](https://www.prisma.io/docs)
- [MySQL 8.0 文档](https://dev.mysql.com/doc/refman/8.0/en/)
- [数据库设计最佳实践](https://www.prisma.io/docs/guides/database/developing-with-prisma-migrate)
