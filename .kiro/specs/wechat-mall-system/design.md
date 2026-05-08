# 设计文档 - 微信小程序商城系统

## 1. 概述

本设计文档基于需求文档，详细说明微信小程序商城系统的技术架构、数据库设计、API 接口设计、业务逻辑设计等核心内容。系统采用三端分离架构：服务端（NestJS + Fastify + Prisma + MySQL）、管理端网页（Ant Design Pro + React）、小程序端（UniApp + NutUI），提供完整的电商解决方案。

### 1.1 设计目标

- **高性能**: 通过 Fastify + JSON Schema 序列化实现高吞吐量 API 服务
- **可扩展**: 模块化设计，支持功能快速迭代和扩展
- **易维护**: 清晰的代码结构和完善的文档
- **安全可靠**: 完善的权限控制、数据加密和异常处理机制
- **用户体验**: 流畅的前端交互和快速的响应速度

### 1.2 技术选型说明

| 技术栈 | 选型 | 理由 |
|--------|------|------|
| 服务端框架 | NestJS + Fastify | 模块化架构，高性能，TypeScript 支持 |
| ORM | Prisma | 类型安全，自动迁移，优秀的开发体验 |
| 数据库 | MySQL 8.0 | 成熟稳定，事务支持，适合电商场景 |
| 缓存 | Redis 7.0 | 高性能缓存，支持多种数据结构 |
| 管理端 | Ant Design Pro + React | 企业级 UI 组件，开箱即用的脚手架 |
| 小程序端 | UniApp + NutUI | 跨平台支持，组件丰富，开发效率高 |
| 容器化 | Docker + Docker Compose | 环境一致性，一键部署 |

## 2. 系统架构设计

### 2.1 整体架构

系统采用三端分离架构，通过 RESTful API 进行通信：

```mermaid
graph TB
    subgraph "客户端层"
        A[小程序端<br/>UniApp + NutUI]
        B[管理端网页<br/>Ant Design Pro]
    end
    
    subgraph "服务端层"
        C[NestJS + Fastify]
        D[JWT 认证]
        E[权限守卫]
    end
    
    subgraph "数据层"
        F[MySQL 8.0<br/>主数据库]
        G[Redis 7.0<br/>缓存层]
    end
    
    subgraph "第三方服务"
        H[微信支付]
        I[物流 API]
        J[微信开放平台]
    end
    
    A -->|Store API| C
    B -->|Admin API| C
    C --> D
    D --> E
    E --> F
    E --> G
    C --> H
    C --> I
    C --> J
```

### 2.2 三端职责划分

#### 2.2.1 服务端（Server）

**技术栈**: NestJS + Fastify + Prisma + MySQL + Redis

**核心职责**:
- 提供统一的 RESTful API 接口
- 业务逻辑处理（订单、支付、库存等）
- 数据持久化和缓存管理
- 权限控制和身份认证
- 第三方服务对接（微信支付、物流 API）
- 定时任务处理

**API 分类**:
- **Admin API** (`/admin/*`): 管理端专用，需要管理员权限
- **Store API** (`/store/*`): 小程序端专用，部分接口需要用户登录

#### 2.2.2 管理端网页（Admin Web）

**技术栈**: React 18 + Ant Design Pro + TypeScript

**核心职责**:
- 商品管理（CRUD、批量操作、SKU 配置）
- 订单管理（查看、发货、导出）
- 营销管理（优惠券、折扣规则、首页配置）
- 用户管理（内部员工白名单、权限配置）
- 物流管理（快递公司、运费模板）
- 售后管理（审核、退款）
- 数据统计（销售额、订单量、用户量）
- 系统配置（权限、角色、操作日志）

#### 2.2.3 小程序端（Miniprogram）

**技术栈**: UniApp + Vue3 + NutUI + TypeScript

**核心职责**:
- 用户注册登录（微信授权）
- 商品浏览和搜索
- 购物车管理
- 订单创建和支付
- 物流查询
- 售后申请
- 个人中心（订单、优惠券、地址管理）

### 2.3 部署架构

```mermaid
graph LR
    subgraph "Docker Compose 环境"
        A[Nginx<br/>反向代理]
        B[Server Container<br/>NestJS + Fastify]
        C[Admin Web Container<br/>静态文件]
        D[Miniprogram Container<br/>静态文件]
        E[MySQL Container<br/>数据库]
        F[Redis Container<br/>缓存]
    end
    
    A --> B
    A --> C
    A --> D
    B --> E
    B --> F
```

**部署特点**:
- 所有服务通过 Docker Compose 一键启动
- 使用 Docker Volumes 实现数据持久化
- 通过环境变量统一配置
- 支持水平扩展（多实例部署）

### 2.4 数据流向

#### 2.4.1 用户下单流程

```mermaid
sequenceDiagram
    participant U as 小程序用户
    participant M as 小程序端
    participant S as 服务端
    participant DB as MySQL
    participant R as Redis
    participant W as 微信支付
    
    U->>M: 选择商品，加入购物车
    M->>S: POST /store/cart/add
    S->>R: 缓存购物车数据
    S-->>M: 返回成功
    
    U->>M: 提交订单
    M->>S: POST /store/orders
    S->>DB: 校验库存
    S->>DB: 锁定库存
    S->>DB: 创建订单
    S-->>M: 返回订单信息
    
    U->>M: 发起支付
    M->>S: POST /store/payments/wechat
    S->>W: 调用微信支付 API
    W-->>S: 返回支付参数
    S-->>M: 返回支付参数
    M->>W: 调起微信支付
    W-->>M: 支付成功
    W->>S: 支付回调
    S->>DB: 更新订单状态
    S->>DB: 扣减库存
    S-->>W: 确认回调
```

#### 2.4.2 管理员发货流程

```mermaid
sequenceDiagram
    participant A as 管理员
    participant W as 管理端网页
    participant S as 服务端
    participant DB as MySQL
    participant L as 物流 API
    participant U as 小程序用户
    
    A->>W: 查看待发货订单
    W->>S: GET /admin/orders?status=paid
    S->>DB: 查询订单
    S-->>W: 返回订单列表
    
    A->>W: 录入物流信息
    W->>S: PATCH /admin/orders/:id/ship
    S->>DB: 更新订单状态
    S->>L: 推送物流信息
    S->>U: 发送订阅消息
    S-->>W: 返回成功
```

## 3. 数据库设计

### 3.1 数据库选型

**选择 MySQL 8.0 的原因**:
- 成熟稳定，适合电商场景
- 支持事务，确保数据一致性
- 丰富的索引类型，优化查询性能
- 与 Prisma ORM 完美适配

### 3.2 核心数据模型

以下是完整的 Prisma Schema 设计：


```prisma
// prisma/schema.prisma

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

// ==================== 用户相关模型 ====================

// 小程序用户表（外部用户 + 内部员工）
model Customer {
  id            String    @id @default(cuid())
  email         String?   @unique
  phone         String    @unique // 手机号（登录凭证）
  password      String? // 密码（bcrypt 加密，可选）
  name          String? // 用户昵称
  avatar        String? // 头像 URL
  isInternal    Boolean   @default(false) @map("is_internal") // 是否内部员工
  wechatOpenId  String?   @unique @map("wechat_open_id") // 微信 OpenID
  wechatUnionId String?   @map("wechat_union_id") // 微信 UnionID
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  deletedAt     DateTime? @map("deleted_at") // 软删除
  
  // 关联关系
  orders        Order[]
  cart          Cart?
  addresses     Address[]
  coupons       CustomerCoupon[]
  behaviors     UserBehavior[]
  productViews  ProductView[]
  searchLogs    SearchLog[]
  points        Point?
  giftCards     GiftCard[]
  recommendations ProductRecommendation[]
  tags          UserTag[]
  pointTransactions PointTransaction[]
  campaignParticipations CampaignParticipation[]
  campaignParticipations CampaignParticipation[]
  
  @@map("customers")
  @@index([phone])
  @@index([isInternal])
}

// 管理员表
model Admin {
  id        String    @id @default(cuid())
  email     String    @unique
  password  String // bcrypt 加密
  name      String
  roleId    String    @map("role_id")
  role      Role      @relation(fields: [roleId], references: [id])
  isActive  Boolean   @default(true) @map("is_active")
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  operationLogs OperationLog[]
  inventoryLogs InventoryLog[]
  stockAlertHistory StockAlertHistory[]
  stockTransfers StockTransfer[]
  stockAdjustments StockAdjustment[]
  importTasks   ImportTask[]
  exportTasks   ExportTask[]
  mediaLibrary  MediaLibrary[]
  
  @@map("admins")
  @@index([email])
  @@index([roleId])
}

// 角色表（RBAC）
model Role {
  id          String   @id @default(cuid())
  name        String   @unique // 角色名称（如：管理员、运营、财务）
  description String?
  permissions Json // 权限列表（JSON 格式）
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  admins Admin[]
  
  @@map("roles")
}

// ==================== 商品相关模型 ====================

// 商品分类表
model Category {
  id        String    @id @default(cuid())
  name      String // 分类名称
  parentId  String?   @map("parent_id") // 父分类 ID（一级分类为 null）
  parent    Category? @relation("CategoryToCategory", fields: [parentId], references: [id])
  children  Category[] @relation("CategoryToCategory")
  icon      String? // 分类图标 URL
  sort      Int       @default(0) // 排序（数字越小越靠前）
  isVisible Boolean   @default(true) @map("is_visible") // 是否可见
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  products Product[]
  
  @@map("categories")
  @@index([parentId])
  @@index([sort])
}

// 商品表
model Product {
  id          String    @id @default(cuid())
  name        String // 商品名称
  description String?   @db.Text // 商品描述
  thumbnail   String? // 封面图 URL
  images      Json? // 商品图片列表（JSON 数组）
  price       Decimal   @db.Decimal(10, 2) // 售价
  originalPrice Decimal? @db.Decimal(10, 2) @map("original_price") // 划线价
  stock       Int       @default(0) // 总库存
  sales       Int       @default(0) // 销量
  categoryId  String    @map("category_id")
  category    Category  @relation(fields: [categoryId], references: [id])
  tags        Json? // 标签（JSON 数组）
  visibility  String    @default("all") // 可见范围：all（全员）、internal（仅内部）、external（仅外部）
  status      String    @default("draft") // 状态：draft（草稿）、active（上架）、inactive（下架）
  stockAlert  Int       @default(10) @map("stock_alert") // 库存预警值
  limitPerOrder Int?    @map("limit_per_order") // 限购数量
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  deletedAt   DateTime? @map("deleted_at") // 软删除
  
  // 关联关系
  skus        ProductSku[]
  orderItems  OrderItem[]
  cartItems   CartItem[]
  productViews ProductView[]
  inventoryLogs InventoryLog[]
  stockAlertHistory StockAlertHistory[]
  stockTransfers StockTransfer[]
  stockAdjustments StockAdjustment[]
  recommendations ProductRecommendation[]
  salesStatistics ProductSalesStatistic[]
  
  @@map("products")
  @@index([categoryId])
  @@index([status])
  @@index([visibility])
}

// 商品 SKU 表
model ProductSku {
  id        String    @id @default(cuid())
  productId String    @map("product_id")
  product   Product   @relation(fields: [productId], references: [id], onDelete: Cascade)
  name      String // SKU 名称（如：红色-L）
  attributes Json // SKU 属性（JSON 对象，如：{"颜色": "红色", "尺寸": "L"}）
  price     Decimal   @db.Decimal(10, 2) // SKU 价格
  stock     Int       @default(0) // SKU 库存
  sku       String    @unique // SKU 编码
  createdAt DateTime  @default(now()) @map("created_at")
  updatedAt DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  orderItems OrderItem[]
  cartItems  CartItem[]
  inventoryLogs InventoryLog[]
  stockAlertHistory StockAlertHistory[]
  stockTransfers StockTransfer[]
  stockAdjustments StockAdjustment[]
  
  @@map("product_skus")
  @@index([productId])
  @@index([sku])
}

// ==================== 订单相关模型 ====================

// 订单表
model Order {
  id              String    @id @default(cuid())
  orderNo         String    @unique @map("order_no") // 订单编号
  customerId      String    @map("customer_id")
  customer        Customer  @relation(fields: [customerId], references: [id])
  status          String    @default("pending") // 订单状态：pending（待支付）、paid（已支付）、shipped（已发货）、completed（已完成）、cancelled（已取消）
  totalAmount     Decimal   @db.Decimal(10, 2) @map("total_amount") // 商品总金额
  discountAmount  Decimal   @default(0) @db.Decimal(10, 2) @map("discount_amount") // 优惠金额
  shippingFee     Decimal   @default(0) @db.Decimal(10, 2) @map("shipping_fee") // 运费
  finalAmount     Decimal   @db.Decimal(10, 2) @map("final_amount") // 实付金额
  addressId       String    @map("address_id")
  address         Address   @relation(fields: [addressId], references: [id])
  remark          String? // 订单备注
  paymentMethod   String?   @map("payment_method") // 支付方式：wechat（微信支付）
  paidAt          DateTime? @map("paid_at") // 支付时间
  shippedAt       DateTime? @map("shipped_at") // 发货时间
  completedAt     DateTime? @map("completed_at") // 完成时间
  cancelledAt     DateTime? @map("cancelled_at") // 取消时间
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  items           OrderItem[]
  payment         Payment?
  shipment        Shipment?
  afterSales      AfterSale[]
  invoices        Invoice[]
  refundRecords   RefundRecord[]
  
  @@map("orders")
  @@index([customerId])
  @@index([status])
  @@index([orderNo])
  @@index([createdAt])
}

// 订单商品表
model OrderItem {
  id         String     @id @default(cuid())
  orderId    String     @map("order_id")
  order      Order      @relation(fields: [orderId], references: [id], onDelete: Cascade)
  productId  String     @map("product_id")
  product    Product    @relation(fields: [productId], references: [id])
  skuId      String?    @map("sku_id")
  sku        ProductSku? @relation(fields: [skuId], references: [id])
  name       String // 商品名称（快照）
  thumbnail  String? // 商品图片（快照）
  price      Decimal    @db.Decimal(10, 2) // 单价（快照）
  quantity   Int // 数量
  subtotal   Decimal    @db.Decimal(10, 2) // 小计
  createdAt  DateTime   @default(now()) @map("created_at")
  
  @@map("order_items")
  @@index([orderId])
  @@index([productId])
}

// ==================== 支付相关模型 ====================

// 支付记录表
model Payment {
  id              String    @id @default(cuid())
  orderId         String    @unique @map("order_id")
  order           Order     @relation(fields: [orderId], references: [id])
  paymentNo       String    @unique @map("payment_no") // 支付流水号
  method          String // 支付方式：wechat
  amount          Decimal   @db.Decimal(10, 2) // 支付金额
  status          String    @default("pending") // 支付状态：pending（待支付）、success（成功）、failed（失败）
  transactionId   String?   @map("transaction_id") // 第三方交易号
  paidAt          DateTime? @map("paid_at") // 支付时间
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  
  @@map("payments")
  @@index([orderId])
  @@index([paymentNo])
}

// ==================== 物流相关模型 ====================

// 收货地址表
model Address {
  id         String    @id @default(cuid())
  customerId String    @map("customer_id")
  customer   Customer  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  name       String // 收货人姓名
  phone      String // 收货人电话
  province   String // 省
  city       String // 市
  district   String // 区
  detail     String // 详细地址
  isDefault  Boolean   @default(false) @map("is_default") // 是否默认地址
  createdAt  DateTime  @default(now()) @map("created_at")
  updatedAt  DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  orders Order[]
  
  @@map("addresses")
  @@index([customerId])
}

// 快递公司表
model ExpressCompany {
  id        String     @id @default(cuid())
  name      String     @unique // 快递公司名称
  code      String     @unique // 快递公司编码
  phone     String? // 客服电话
  apiConfig Json? // API 对接配置（JSON 格式）
  isActive  Boolean    @default(true) @map("is_active") // 是否启用
  createdAt DateTime   @default(now()) @map("created_at")
  updatedAt DateTime   @updatedAt @map("updated_at")
  
  // 关联关系
  shipments Shipment[]
  
  @@map("express_companies")
}

// 物流信息表
model Shipment {
  id               String          @id @default(cuid())
  orderId          String          @unique @map("order_id")
  order            Order           @relation(fields: [orderId], references: [id])
  expressCompanyId String          @map("express_company_id")
  expressCompany   ExpressCompany  @relation(fields: [expressCompanyId], references: [id])
  trackingNo       String          @map("tracking_no") // 物流单号
  status           String          @default("pending") // 物流状态：pending（待揽件）、in_transit（运输中）、delivered（已送达）
  trackingInfo     Json? // 物流轨迹（JSON 数组）
  shippedAt        DateTime?       @map("shipped_at") // 发货时间
  deliveredAt      DateTime?       @map("delivered_at") // 送达时间
  createdAt        DateTime        @default(now()) @map("created_at")
  updatedAt        DateTime        @updatedAt @map("updated_at")
  
  @@map("shipments")
  @@index([orderId])
  @@index([trackingNo])
}

// 运费模板表
model ShippingTemplate {
  id        String   @id @default(cuid())
  name      String // 模板名称
  type      String // 计费方式：weight（按重量）、quantity（按件数）、fixed（固定运费）
  rules     Json // 运费规则（JSON 数组）
  freeShippingThreshold Decimal? @db.Decimal(10, 2) @map("free_shipping_threshold") // 满额包邮金额
  isDefault Boolean  @default(false) @map("is_default") // 是否默认模板
  isActive  Boolean  @default(true) @map("is_active") // 是否启用
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  @@map("shipping_templates")
}

// ==================== 营销相关模型 ====================

// 优惠券表
model Coupon {
  id          String    @id @default(cuid())
  name        String // 优惠券名称
  type        String // 类型：no_threshold（无门槛）、full_reduction（满减）、category（品类券）、product（单品券）、discount（折扣券）
  value       Decimal   @db.Decimal(10, 2) // 优惠金额或折扣（折扣券为 0-1 之间的小数）
  threshold   Decimal?  @db.Decimal(10, 2) // 使用门槛（满减券必填）
  totalCount  Int       @map("total_count") // 发放总量
  receivedCount Int     @default(0) @map("received_count") // 已领取数量
  usedCount   Int       @default(0) @map("used_count") // 已使用数量
  limitPerUser Int      @default(1) @map("limit_per_user") // 每人限领数量
  scope       Json? // 适用范围（JSON 对象，如：{"type": "category", "ids": ["cat1", "cat2"]}）
  userType    String    @default("all") @map("user_type") // 适用用户：all（全部）、internal（内部）、external（外部）
  startAt     DateTime  @map("start_at") // 有效期开始时间
  endAt       DateTime  @map("end_at") // 有效期结束时间
  isActive    Boolean   @default(true) @map("is_active") // 是否启用
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  customerCoupons CustomerCoupon[]
  
  @@map("coupons")
  @@index([type])
  @@index([isActive])
}

// 用户优惠券表
model CustomerCoupon {
  id         String    @id @default(cuid())
  customerId String    @map("customer_id")
  customer   Customer  @relation(fields: [customerId], references: [id], onDelete: Cascade)
  couponId   String    @map("coupon_id")
  coupon     Coupon    @relation(fields: [couponId], references: [id])
  status     String    @default("unused") // 状态：unused（未使用）、used（已使用）、expired（已过期）
  usedAt     DateTime? @map("used_at") // 使用时间
  expiredAt  DateTime  @map("expired_at") // 过期时间
  createdAt  DateTime  @default(now()) @map("created_at")
  
  @@map("customer_coupons")
  @@index([customerId])
  @@index([couponId])
  @@index([status])
}

// 折扣规则表（多件折扣、满减等）
model DiscountRule {
  id        String   @id @default(cuid())
  name      String // 规则名称
  type      String // 类型：multi_buy（多件折扣）、full_reduction（满减）
  rules     Json // 规则配置（JSON 数组）
  scope     Json? // 适用范围（JSON 对象）
  canStack  Boolean  @default(false) @map("can_stack") // 是否可与优惠券叠加
  startAt   DateTime @map("start_at") // 有效期开始时间
  endAt     DateTime @map("end_at") // 有效期结束时间
  isActive  Boolean  @default(true) @map("is_active") // 是否启用
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  @@map("discount_rules")
  @@index([type])
  @@index([isActive])
}

// 首页配置表
model HomeConfig {
  id        String   @id @default(cuid())
  type      String // 类型：banner（轮播图）、nav（导航图标）、recommend（推荐商品）
  title     String? // 标题
  imageUrl  String?  @map("image_url") // 图片 URL
  linkType  String?  @map("link_type") // 链接类型：product（商品）、category（分类）、url（外部链接）
  linkValue String?  @map("link_value") // 链接值
  sort      Int      @default(0) // 排序
  isActive  Boolean  @default(true) @map("is_active") // 是否启用
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  @@map("home_configs")
  @@index([type])
  @@index([sort])
}

// ==================== 售后相关模型 ====================

// 售后申请表
model AfterSale {
  id               String    @id @default(cuid())
  afterSaleNo      String    @unique @map("after_sale_no") // 售后单号
  orderId          String    @map("order_id")
  order            Order     @relation(fields: [orderId], references: [id])
  type             String // 类型：refund_only（仅退款）、return_refund（退货退款）
  reason           String // 售后原因
  description      String? // 详细说明
  images           Json? // 凭证图片（JSON 数组）
  refundAmount     Decimal   @db.Decimal(10, 2) @map("refund_amount") // 退款金额
  status           String    @default("pending") // 状态：pending（待审核）、approved（已同意）、rejected（已拒绝）、returning（退货中）、completed（已完成）
  rejectReason     String?   @map("reject_reason") // 拒绝理由
  returnExpressId  String?   @map("return_express_id") // 退货快递公司 ID
  returnTrackingNo String?   @map("return_tracking_no") // 退货物流单号
  refundedAt       DateTime? @map("refunded_at") // 退款时间
  createdAt        DateTime  @default(now()) @map("created_at")
  updatedAt        DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  refundRecords    RefundRecord[]
  
  @@map("after_sales")
  @@index([orderId])
  @@index([status])
  @@index([afterSaleNo])
}

// ==================== 购物车相关模型 ====================

// 购物车表
model Cart {
  id         String     @id @default(cuid())
  customerId String     @unique @map("customer_id")
  customer   Customer   @relation(fields: [customerId], references: [id], onDelete: Cascade)
  createdAt  DateTime   @default(now()) @map("created_at")
  updatedAt  DateTime   @updatedAt @map("updated_at")
  
  // 关联关系
  items CartItem[]
  
  @@map("carts")
}

// 购物车商品表
model CartItem {
  id        String     @id @default(cuid())
  cartId    String     @map("cart_id")
  cart      Cart       @relation(fields: [cartId], references: [id], onDelete: Cascade)
  productId String     @map("product_id")
  product   Product    @relation(fields: [productId], references: [id])
  skuId     String?    @map("sku_id")
  sku       ProductSku? @relation(fields: [skuId], references: [id])
  quantity  Int // 数量
  createdAt DateTime   @default(now()) @map("created_at")
  updatedAt DateTime   @updatedAt @map("updated_at")
  
  @@map("cart_items")
  @@index([cartId])
  @@index([productId])
}

// ==================== 系统相关模型 ====================

// 操作日志表
model OperationLog {
  id        String   @id @default(cuid())
  adminId   String   @map("admin_id")
  admin     Admin    @relation(fields: [adminId], references: [id])
  action    String // 操作类型
  module    String // 操作模块
  content   String   @db.Text // 操作内容
  ip        String // IP 地址
  createdAt DateTime @default(now()) @map("created_at")
  
  @@map("operation_logs")
  @@index([adminId])
  @@index([createdAt])
}
// ==================== 库存管理相关模型 ====================

// 库存日志表
model InventoryLog {
  id          String   @id @default(cuid())
  productId   String   @map("product_id")
  product     Product  @relation(fields: [productId], references: [id])
  skuId       String?  @map("sku_id")
  sku         ProductSku? @relation(fields: [skuId], references: [id])
  type        String // 操作类型：in（入库）、out（出库）、lock（锁定）、unlock（解锁）、adjust（调整）
  quantity    Int // 变动数量（正数为增加，负数为减少）
  stockBefore Int      @map("stock_before") // 操作前库存
  stockAfter  Int      @map("stock_after") // 操作后库存
  reason      String // 操作原因：purchase（采购）、sale（销售）、return（退货）、damage（损坏）、adjust（调整）
  relatedId   String?  @map("related_id") // 关联 ID（订单 ID、采购单 ID 等）
  relatedType String?  @map("related_type") // 关联类型
  operatorId  String?  @map("operator_id") // 操作员 ID
  operator    Admin?   @relation(fields: [operatorId], references: [id])
  remark      String? // 备注
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("inventory_logs")
  @@index([productId])
  @@index([skuId])
  @@index([type])
  @@index([createdAt])
}

// 库存预警历史表
model StockAlertHistory {
  id          String   @id @default(cuid())
  productId   String   @map("product_id")
  product     Product  @relation(fields: [productId], references: [id])
  skuId       String?  @map("sku_id")
  sku         ProductSku? @relation(fields: [skuId], references: [id])
  alertType   String   @map("alert_type") // 预警类型：low_stock（库存不足）、out_of_stock（缺货）
  currentStock Int     @map("current_stock") // 当前库存
  alertThreshold Int   @map("alert_threshold") // 预警阈值
  status      String   @default("pending") // 状态：pending（待处理）、handled（已处理）、ignored（已忽略）
  handledBy   String?  @map("handled_by") // 处理人 ID
  handler     Admin?   @relation(fields: [handledBy], references: [id])
  handledAt   DateTime? @map("handled_at") // 处理时间
  remark      String? // 处理备注
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("stock_alert_history")
  @@index([productId])
  @@index([alertType])
  @@index([status])
  @@index([createdAt])
}

// 仓库位置表
model WarehouseLocation {
  id          String   @id @default(cuid())
  code        String   @unique // 位置编码：A01-001
  name        String // 位置名称
  warehouseId String   @map("warehouse_id") // 仓库 ID
  warehouse   Warehouse @relation(fields: [warehouseId], references: [id])
  zone        String // 区域：A、B、C
  row         String // 排：01、02、03
  shelf       String // 架：001、002、003
  capacity    Int      @default(0) // 容量
  currentStock Int     @default(0) @map("current_stock") // 当前库存
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  stockTransfersFrom StockTransfer[] @relation("TransferFrom")
  stockTransfersTo   StockTransfer[] @relation("TransferTo")
  
  @@map("warehouse_locations")
  @@index([warehouseId])
  @@index([zone, row, shelf])
}

// 仓库表
model Warehouse {
  id        String   @id @default(cuid())
  name      String   @unique // 仓库名称
  code      String   @unique // 仓库编码
  address   String // 仓库地址
  manager   String? // 仓库管理员
  phone     String? // 联系电话
  isActive  Boolean  @default(true) @map("is_active")
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  locations WarehouseLocation[]
  
  @@map("warehouses")
}

// 库存调拨表
model StockTransfer {
  id              String            @id @default(cuid())
  transferNo      String            @unique @map("transfer_no") // 调拨单号
  productId       String            @map("product_id")
  product         Product           @relation(fields: [productId], references: [id])
  skuId           String?           @map("sku_id")
  sku             ProductSku?       @relation(fields: [skuId], references: [id])
  fromLocationId  String            @map("from_location_id")
  fromLocation    WarehouseLocation @relation("TransferFrom", fields: [fromLocationId], references: [id])
  toLocationId    String            @map("to_location_id")
  toLocation      WarehouseLocation @relation("TransferTo", fields: [toLocationId], references: [id])
  quantity        Int // 调拨数量
  status          String            @default("pending") // 状态：pending（待调拨）、in_transit（调拨中）、completed（已完成）、cancelled（已取消）
  reason          String // 调拨原因
  operatorId      String            @map("operator_id")
  operator        Admin             @relation(fields: [operatorId], references: [id])
  completedAt     DateTime?         @map("completed_at")
  remark          String?
  createdAt       DateTime          @default(now()) @map("created_at")
  updatedAt       DateTime          @updatedAt @map("updated_at")
  
  @@map("stock_transfers")
  @@index([transferNo])
  @@index([productId])
  @@index([status])
}

// 库存调整表
model StockAdjustment {
  id          String   @id @default(cuid())
  adjustmentNo String  @unique @map("adjustment_no") // 调整单号
  productId   String   @map("product_id")
  product     Product  @relation(fields: [productId], references: [id])
  skuId       String?  @map("sku_id")
  sku         ProductSku? @relation(fields: [skuId], references: [id])
  type        String // 调整类型：increase（增加）、decrease（减少）
  quantity    Int // 调整数量
  stockBefore Int      @map("stock_before") // 调整前库存
  stockAfter  Int      @map("stock_after") // 调整后库存
  reason      String // 调整原因：damage（损坏）、loss（丢失）、found（盘盈）、error（错误）
  operatorId  String   @map("operator_id")
  operator    Admin    @relation(fields: [operatorId], references: [id])
  remark      String? // 备注
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("stock_adjustments")
  @@index([adjustmentNo])
  @@index([productId])
  @@index([type])
  @@index([createdAt])
}

// ==================== 通知系统相关模型 ====================

// 通知表
model Notification {
  id         String   @id @default(cuid())
  type       String // 通知类型：order（订单）、system（系统）、marketing（营销）、alert（预警）
  title      String // 通知标题
  content    String   @db.Text // 通知内容
  targetType String   @map("target_type") // 目标类型：all（全部用户）、user（指定用户）、role（指定角色）
  targetId   String?  @map("target_id") // 目标 ID（用户 ID 或角色 ID）
  channel    String // 发送渠道：app（应用内）、sms（短信）、email（邮件）、wechat（微信）
  status     String   @default("pending") // 状态：pending（待发送）、sent（已发送）、failed（发送失败）
  sentAt     DateTime? @map("sent_at") // 发送时间
  templateId String?  @map("template_id") // 模板 ID
  template   NotificationTemplate? @relation(fields: [templateId], references: [id])
  data       Json? // 模板数据
  createdAt  DateTime @default(now()) @map("created_at")
  
  // 关联关系
  logs NotificationLog[]
  
  @@map("notifications")
  @@index([type])
  @@index([targetType, targetId])
  @@index([status])
  @@index([createdAt])
}

// 通知模板表
model NotificationTemplate {
  id          String   @id @default(cuid())
  name        String   @unique // 模板名称
  type        String // 模板类型：order_paid（订单支付）、order_shipped（订单发货）、stock_alert（库存预警）
  channel     String // 适用渠道：app、sms、email、wechat
  title       String // 标题模板
  content     String   @db.Text // 内容模板
  variables   Json? // 变量定义（JSON 数组）
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  notifications Notification[]
  
  @@map("notification_templates")
  @@index([type])
  @@index([channel])
}

// 通知日志表
model NotificationLog {
  id             String       @id @default(cuid())
  notificationId String       @map("notification_id")
  notification   Notification @relation(fields: [notificationId], references: [id])
  recipientType  String       @map("recipient_type") // 接收者类型：customer、admin
  recipientId    String       @map("recipient_id") // 接收者 ID
  channel        String // 发送渠道
  status         String // 发送状态：success（成功）、failed（失败）
  response       Json? // 第三方响应
  errorMessage   String?      @map("error_message") // 错误信息
  sentAt         DateTime?    @map("sent_at") // 发送时间
  readAt         DateTime?    @map("read_at") // 阅读时间
  createdAt      DateTime     @default(now()) @map("created_at")
  
  @@map("notification_logs")
  @@index([notificationId])
  @@index([recipientType, recipientId])
  @@index([status])
  @@index([createdAt])
}

// ==================== 内容管理相关模型 ====================

// 文章表
model Article {
  id          String          @id @default(cuid())
  title       String // 文章标题
  summary     String? // 文章摘要
  content     String          @db.LongText // 文章内容
  thumbnail   String? // 封面图
  categoryId  String          @map("category_id")
  category    ArticleCategory @relation(fields: [categoryId], references: [id])
  tags        Json? // 标签（JSON 数组）
  author      String // 作者
  status      String          @default("draft") // 状态：draft（草稿）、published（已发布）、archived（已归档）
  viewCount   Int             @default(0) @map("view_count") // 浏览次数
  publishedAt DateTime?       @map("published_at") // 发布时间
  createdAt   DateTime        @default(now()) @map("created_at")
  updatedAt   DateTime        @updatedAt @map("updated_at")
  
  @@map("articles")
  @@index([categoryId])
  @@index([status])
  @@index([publishedAt])
}

// 文章分类表
model ArticleCategory {
  id          String    @id @default(cuid())
  name        String    @unique // 分类名称
  description String? // 分类描述
  sort        Int       @default(0) // 排序
  isActive    Boolean   @default(true) @map("is_active")
  createdAt   DateTime  @default(now()) @map("created_at")
  updatedAt   DateTime  @updatedAt @map("updated_at")
  
  // 关联关系
  articles Article[]
  
  @@map("article_categories")
  @@index([sort])
}

// 横幅广告表（独立于 home_configs）
model Banner {
  id        String   @id @default(cuid())
  title     String // 横幅标题
  imageUrl  String   @map("image_url") // 图片 URL
  linkType  String   @map("link_type") // 链接类型：product（商品）、category（分类）、article（文章）、url（外部链接）
  linkValue String   @map("link_value") // 链接值
  position  String // 展示位置：home_top（首页顶部）、home_middle（首页中部）、category（分类页）
  startAt   DateTime @map("start_at") // 开始时间
  endAt     DateTime @map("end_at") // 结束时间
  sort      Int      @default(0) // 排序
  isActive  Boolean  @default(true) @map("is_active")
  clickCount Int     @default(0) @map("click_count") // 点击次数
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  @@map("banners")
  @@index([position])
  @@index([isActive])
  @@index([sort])
}

// 自定义页面表
model CustomPage {
  id        String   @id @default(cuid())
  title     String // 页面标题
  slug      String   @unique // 页面路径（如：about-us）
  content   String   @db.LongText // 页面内容（HTML）
  template  String   @default("default") // 页面模板
  seoTitle  String?  @map("seo_title") // SEO 标题
  seoDescription String? @map("seo_description") // SEO 描述
  seoKeywords String? @map("seo_keywords") // SEO 关键词
  status    String   @default("draft") // 状态：draft（草稿）、published（已发布）
  viewCount Int      @default(0) @map("view_count") // 浏览次数
  publishedAt DateTime? @map("published_at") // 发布时间
  createdAt DateTime @default(now()) @map("created_at")
  updatedAt DateTime @updatedAt @map("updated_at")
  
  @@map("custom_pages")
  @@index([slug])
  @@index([status])
}

// 媒体库表
model MediaLibrary {
  id        String   @id @default(cuid())
  filename  String // 文件名
  originalName String @map("original_name") // 原始文件名
  mimeType  String   @map("mime_type") // MIME 类型
  size      Int // 文件大小（字节）
  url       String // 文件 URL
  path      String // 文件路径
  category  String   @default("other") // 分类：image（图片）、video（视频）、document（文档）、other（其他）
  uploaderId String  @map("uploader_id") // 上传者 ID
  uploader  Admin    @relation(fields: [uploaderId], references: [id])
  alt       String? // 图片 alt 文本
  description String? // 文件描述
  tags      Json? // 标签（JSON 数组）
  createdAt DateTime @default(now()) @map("created_at")
  
  @@map("media_library")
  @@index([category])
  @@index([uploaderId])
  @@index([mimeType])
  @@index([createdAt])
}

// ==================== 商品批量操作相关模型 ====================

// 导入任务表
model ImportTask {
  id          String   @id @default(cuid())
  taskNo      String   @unique @map("task_no") // 任务编号
  type        String // 导入类型：product（商品）、sku（SKU）、inventory（库存）、customer（用户）
  filename    String // 文件名
  fileUrl     String   @map("file_url") // 文件 URL
  totalRows   Int      @map("total_rows") // 总行数
  successRows Int      @default(0) @map("success_rows") // 成功行数
  failedRows  Int      @default(0) @map("failed_rows") // 失败行数
  status      String   @default("pending") // 状态：pending（待处理）、processing（处理中）、completed（已完成）、failed（失败）
  progress    Int      @default(0) // 进度（0-100）
  operatorId  String   @map("operator_id")
  operator    Admin    @relation(fields: [operatorId], references: [id])
  startedAt   DateTime? @map("started_at") // 开始时间
  completedAt DateTime? @map("completed_at") // 完成时间
  errorSummary Json?   @map("error_summary") // 错误汇总
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  logs ImportLog[]
  
  @@map("import_tasks")
  @@index([type])
  @@index([status])
  @@index([operatorId])
  @@index([createdAt])
}

// 导入日志表
model ImportLog {
  id         String     @id @default(cuid())
  taskId     String     @map("task_id")
  task       ImportTask @relation(fields: [taskId], references: [id], onDelete: Cascade)
  rowNumber  Int        @map("row_number") // 行号
  status     String // 状态：success（成功）、failed（失败）、skipped（跳过）
  data       Json // 原始数据
  result     Json? // 处理结果
  errorMessage String?  @map("error_message") // 错误信息
  createdAt  DateTime   @default(now()) @map("created_at")
  
  @@map("import_logs")
  @@index([taskId])
  @@index([status])
  @@index([rowNumber])
}

// 导出任务表
model ExportTask {
  id          String   @id @default(cuid())
  taskNo      String   @unique @map("task_no") // 任务编号
  type        String // 导出类型：product（商品）、order（订单）、customer（用户）、sales_report（销售报表）
  filters     Json? // 导出筛选条件
  totalRows   Int?     @map("total_rows") // 总行数
  status      String   @default("pending") // 状态：pending（待处理）、processing（处理中）、completed（已完成）、failed（失败）
  progress    Int      @default(0) // 进度（0-100）
  fileUrl     String?  @map("file_url") // 导出文件 URL
  operatorId  String   @map("operator_id")
  operator    Admin    @relation(fields: [operatorId], references: [id])
  startedAt   DateTime? @map("started_at") // 开始时间
  completedAt DateTime? @map("completed_at") // 完成时间
  expiredAt   DateTime? @map("expired_at") // 文件过期时间
  errorMessage String? @map("error_message") // 错误信息
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("export_tasks")
  @@index([type])
  @@index([status])
  @@index([operatorId])
  @@index([createdAt])
}
```

### 3.3 数据库表关系图

```mermaid
erDiagram
    Customer ||--o{ Order : places
    Customer ||--o| Cart : has
    Customer ||--o{ Address : has
    Customer ||--o{ CustomerCoupon : receives
    Customer ||--o| Point : has
    Customer ||--o{ GiftCard : owns
    Customer ||--o{ ProductRecommendation : receives
    Customer ||--o{ UserTag : has
    Customer ||--o{ CampaignParticipation : participates
    
    Admin }o--|| Role : has
    Admin ||--o{ OperationLog : creates
    
    Category ||--o{ Product : contains
    Category ||--o{ Category : "parent-child"
    
    Product ||--o{ ProductSku : has
    Product ||--o{ OrderItem : "ordered in"
    Product ||--o{ CartItem : "added to"
    Product ||--o{ ProductSalesStatistic : "statistics for"
    
    Order ||--o{ OrderItem : contains
    Order ||--|| Payment : has
    Order ||--o| Shipment : has
    Order ||--o{ AfterSale : has
    Order ||--o{ Invoice : "invoiced for"
    Order ||--o{ RefundRecord : "refunded for"
    Order }o--|| Address : "ships to"
    
    Shipment }o--|| ExpressCompany : "shipped by"
    
    Coupon ||--o{ CustomerCoupon : "issued as"
    
    Cart ||--o{ CartItem : contains
    
    Point ||--o{ PointLog : "logs for"
    
    GiftCard ||--o{ GiftCardUsageLog : "usage logs"
    
    MarketingCampaign ||--o{ CampaignParticipation : "participations in"
    
    AccountBalance ||--o{ TransactionRecord : "transactions for"
    
    AfterSale ||--o{ RefundRecord : "refunds for"
```

### 3.4 索引设计

为提升查询性能，在以下字段上创建索引：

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
| order_items | order_id | INDEX | 订单商品查询 |
| payments | payment_no | UNIQUE | 支付流水查询 |
| shipments | tracking_no | INDEX | 物流单号查询 |

### 3.5 数据完整性约束

1. **外键约束**: 所有关联关系使用外键约束，确保数据一致性
2. **级联删除**: 用户删除时级联删除地址、购物车等关联数据
3. **软删除**: 商品、用户等核心数据使用软删除（deletedAt 字段）
4. **唯一约束**: 手机号、邮箱、订单号等字段设置唯一约束
5. **非空约束**: 关键字段（如商品名称、价格）设置非空约束


## 4. API 接口设计

### 4.1 RESTful API 规范

#### 4.1.1 接口命名规范

- **资源命名**: 使用复数名词（如 `/products`、`/orders`）
- **路径层级**: 不超过 3 层（如 `/admin/products/:id/skus`）
- **动作表达**: 使用 HTTP 方法表达操作意图
  - GET: 查询资源
  - POST: 创建资源
  - PUT: 完整更新资源
  - PATCH: 部分更新资源
  - DELETE: 删除资源

#### 4.1.2 统一响应格式

所有接口返回统一的 JSON 格式：

```typescript
// 成功响应
{
  "code": 200,
  "message": "success",
  "data": {
    // 业务数据
  },
  "meta": {
    // 元数据（分页、统计等）
    "page": 1,
    "pageSize": 20,
    "total": 100
  }
}

// 错误响应
{
  "code": 400,
  "message": "参数错误",
  "errors": [
    {
      "field": "phone",
      "message": "手机号格式不正确"
    }
  ]
}
```

#### 4.1.3 HTTP 状态码规范

| 状态码 | 说明 | 使用场景 |
|--------|------|----------|
| 200 | 成功 | 请求成功处理 |
| 201 | 已创建 | 资源创建成功 |
| 400 | 请求错误 | 参数校验失败 |
| 401 | 未授权 | Token 无效或过期 |
| 403 | 禁止访问 | 无权限操作 |
| 404 | 未找到 | 资源不存在 |
| 409 | 冲突 | 业务逻辑冲突（如库存不足） |
| 429 | 请求过多 | 触发频率限制 |
| 500 | 服务器错误 | 系统异常 |

### 4.2 Admin API（管理端接口）

#### 4.2.1 管理员认证

```typescript
// POST /admin/auth/login
// 管理员登录
interface LoginRequest {
  email: string;
  password: string;
}

interface LoginResponse {
  token: string;
  admin: {
    id: string;
    name: string;
    email: string;
    role: {
      id: string;
      name: string;
      permissions: string[];
    };
  };
}
```

#### 4.2.2 商品管理

```typescript
// GET /admin/products
// 查询商品列表
interface GetProductsQuery {
  page?: number;
  pageSize?: number;
  categoryId?: string;
  status?: 'draft' | 'active' | 'inactive';
  visibility?: 'all' | 'internal' | 'external';
  keyword?: string;
}

// POST /admin/products
// 创建商品
interface CreateProductRequest {
  name: string;
  description?: string;
  thumbnail?: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  stock: number;
  categoryId: string;
  tags?: string[];
  visibility: 'all' | 'internal' | 'external';
  status: 'draft' | 'active' | 'inactive';
  stockAlert?: number;
  limitPerOrder?: number;
  skus?: {
    name: string;
    attributes: Record<string, string>;
    price: number;
    stock: number;
    sku: string;
  }[];
}

// PATCH /admin/products/batch/status
// 批量修改商品状态
interface BatchUpdateStatusRequest {
  ids: string[];
  status: 'active' | 'inactive';
}
```

#### 4.2.3 订单管理

```typescript
// GET /admin/orders
// 查询订单列表
interface GetOrdersQuery {
  page?: number;
  pageSize?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  keyword?: string; // 订单号或用户手机号
}

// PATCH /admin/orders/:id/ship
// 订单发货
interface ShipOrderRequest {
  expressCompanyId: string;
  trackingNo: string;
}

// GET /admin/orders/export
// 导出订单（返回 Excel 文件）
```

#### 4.2.4 营销管理

```typescript
// POST /admin/coupons
// 创建优惠券
interface CreateCouponRequest {
  name: string;
  type: 'no_threshold' | 'full_reduction' | 'category' | 'product' | 'discount';
  value: number;
  threshold?: number;
  totalCount: number;
  limitPerUser: number;
  scope?: {
    type: 'category' | 'product';
    ids: string[];
  };
  userType: 'all' | 'internal' | 'external';
  startAt: string;
  endAt: string;
}

// POST /admin/coupons/:id/distribute
// 批量发放优惠券
interface DistributeCouponRequest {
  customerIds?: string[]; // 指定用户 ID
  phones?: string[]; // 指定手机号
  userType?: 'all' | 'internal' | 'external'; // 按用户类型发放
}
```

#### 4.2.5 物流管理

```typescript
// POST /admin/express-companies
// 新增快递公司
interface CreateExpressCompanyRequest {
  name: string;
  code: string;
  phone?: string;
  apiConfig?: {
    apiKey: string;
    apiUrl: string;
    // 其他配置
  };
}

// GET /admin/logistics/track
// 查询物流轨迹
interface TrackLogisticsQuery {
  trackingNo: string;
  expressCompanyId: string;
}
```

### 4.3 Store API（小程序端接口）

#### 4.3.1 用户认证

```typescript
// POST /store/auth/wechat-login
// 微信一键登录
interface WechatLoginRequest {
  code: string; // 微信登录凭证
  encryptedData?: string; // 加密的用户信息
  iv?: string; // 加密算法初始向量
}

interface WechatLoginResponse {
  token: string;
  customer: {
    id: string;
    name: string;
    avatar: string;
    phone: string;
    isInternal: boolean;
  };
}

// POST /store/auth/phone-login
// 手机号登录
interface PhoneLoginRequest {
  phone: string;
  code: string; // 验证码
}
```

#### 4.3.2 商品浏览

```typescript
// GET /store/products
// 查询商品列表（根据用户身份过滤）
interface GetStoreProductsQuery {
  page?: number;
  pageSize?: number;
  categoryId?: string;
  keyword?: string;
  sortBy?: 'sales' | 'price_asc' | 'price_desc';
}

// GET /store/products/:id
// 查询商品详情
interface ProductDetailResponse {
  id: string;
  name: string;
  description: string;
  thumbnail: string;
  images: string[];
  price: number; // 根据用户身份返回对应价格
  originalPrice: number;
  stock: number;
  sales: number;
  category: {
    id: string;
    name: string;
  };
  tags: string[];
  skus: {
    id: string;
    name: string;
    attributes: Record<string, string>;
    price: number;
    stock: number;
  }[];
  availableCoupons: {
    id: string;
    name: string;
    value: number;
  }[];
}
```

#### 4.3.3 购物车

```typescript
// POST /store/cart/add
// 加入购物车
interface AddToCartRequest {
  productId: string;
  skuId?: string;
  quantity: number;
}

// GET /store/cart
// 查询购物车
interface CartResponse {
  items: {
    id: string;
    product: {
      id: string;
      name: string;
      thumbnail: string;
      price: number;
      stock: number;
    };
    sku?: {
      id: string;
      name: string;
      price: number;
      stock: number;
    };
    quantity: number;
    subtotal: number;
    isAvailable: boolean; // 是否可购买（库存充足且商品上架）
  }[];
  summary: {
    totalAmount: number;
    totalQuantity: number;
  };
}

// PATCH /store/cart/items/:id
// 更新购物车商品数量
interface UpdateCartItemRequest {
  quantity: number;
}

// DELETE /store/cart/items/:id
// 删除购物车商品
```

#### 4.3.4 订单处理

```typescript
// POST /store/orders
// 创建订单
interface CreateOrderRequest {
  items: {
    productId: string;
    skuId?: string;
    quantity: number;
  }[];
  addressId: string;
  couponId?: string;
  remark?: string;
}

interface CreateOrderResponse {
  orderId: string;
  orderNo: string;
  finalAmount: number;
}

// GET /store/orders
// 查询订单列表
interface GetStoreOrdersQuery {
  page?: number;
  pageSize?: number;
  status?: string;
}

// GET /store/orders/:id
// 查询订单详情
interface OrderDetailResponse {
  id: string;
  orderNo: string;
  status: string;
  items: {
    name: string;
    thumbnail: string;
    price: number;
    quantity: number;
    subtotal: number;
  }[];
  totalAmount: number;
  discountAmount: number;
  shippingFee: number;
  finalAmount: number;
  address: {
    name: string;
    phone: string;
    fullAddress: string;
  };
  payment?: {
    method: string;
    paidAt: string;
  };
  shipment?: {
    expressCompany: string;
    trackingNo: string;
    status: string;
  };
  createdAt: string;
}

// DELETE /store/orders/:id
// 取消订单
```

#### 4.3.5 支付

```typescript
// POST /store/payments/wechat
// 发起微信支付
interface CreateWechatPaymentRequest {
  orderId: string;
}

interface CreateWechatPaymentResponse {
  paymentNo: string;
  wechatPayParams: {
    timeStamp: string;
    nonceStr: string;
    package: string;
    signType: string;
    paySign: string;
  };
}

// POST /store/payments/wechat/callback
// 微信支付回调（由微信服务器调用）
```

#### 4.3.6 售后

```typescript
// POST /store/after-sales
// 申请售后
interface CreateAfterSaleRequest {
  orderId: string;
  type: 'refund_only' | 'return_refund';
  reason: string;
  description?: string;
  images?: string[];
  refundAmount: number;
}

// PATCH /store/after-sales/:id/return
// 填写退货物流信息
interface UpdateReturnInfoRequest {
  returnExpressId: string;
  returnTrackingNo: string;
}
```

### 4.4 接口鉴权机制

#### 4.4.1 JWT Token 设计

```typescript
// Token Payload
interface TokenPayload {
  sub: string; // 用户 ID
  type: 'customer' | 'admin'; // 用户类型
  isInternal?: boolean; // 是否内部员工（仅 customer 类型）
  roleId?: string; // 角色 ID（仅 admin 类型）
  iat: number; // 签发时间
  exp: number; // 过期时间
}

// Token 配置
const JWT_CONFIG = {
  secret: process.env.JWT_SECRET,
  expiresIn: '7d', // 7 天过期
  refreshExpiresIn: '30d', // 刷新 Token 30 天过期
};
```

#### 4.4.2 权限守卫

```typescript
// 管理员权限守卫
@UseGuards(AdminAuthGuard, PermissionGuard)
@RequirePermissions('product:create')
@Post('/admin/products')
createProduct() {
  // ...
}

// 用户登录守卫
@UseGuards(CustomerAuthGuard)
@Get('/store/orders')
getOrders() {
  // ...
}

// 内部员工守卫
@UseGuards(CustomerAuthGuard, InternalUserGuard)
@Get('/store/products/internal')
getInternalProducts() {
  // ...
}
```

### 4.5 Fastify 序列化配置（重点）

#### 4.5.1 为什么使用 Fastify 序列化

Fastify 的 JSON Schema 序列化可以带来以下优势：

1. **性能提升**: 相比默认的 `JSON.stringify()`，序列化性能提升 30%-80%
2. **自动校验**: 自动校验响应数据格式，避免返回错误数据
3. **类型安全**: 结合 TypeScript，确保类型一致性
4. **文档生成**: 自动生成 Swagger API 文档

#### 4.5.2 使用 @nestjs/swagger 自动生成 Schema

通过 `@nestjs/swagger` 装饰器，可以自动生成 JSON Schema，无需手写复杂配置：

```typescript
// dto/product.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class ProductDto {
  @ApiProperty({ description: '商品 ID' })
  id: string;

  @ApiProperty({ description: '商品名称' })
  name: string;

  @ApiProperty({ description: '商品价格', type: 'number' })
  price: number;

  @ApiProperty({ description: '商品库存', type: 'integer' })
  stock: number;

  @ApiProperty({ description: '商品封面', required: false })
  thumbnail?: string;

  @ApiProperty({ description: '商品标签', type: [String], required: false })
  tags?: string[];
}

export class ProductListResponseDto {
  @ApiProperty({ type: [ProductDto] })
  data: ProductDto[];

  @ApiProperty({
    description: '分页信息',
    type: 'object',
    properties: {
      page: { type: 'integer' },
      pageSize: { type: 'integer' },
      total: { type: 'integer' },
    },
  })
  meta: {
    page: number;
    pageSize: number;
    total: number;
  };
}
```

#### 4.5.3 在 Controller 中应用序列化

```typescript
// product.controller.ts
import { Controller, Get, Query } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { ProductListResponseDto, ProductDto } from './dto/product.dto';

@ApiTags('商品管理')
@Controller('admin/products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @ApiOperation({ summary: '查询商品列表' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: ProductListResponseDto,
  })
  async findAll(@Query() query: GetProductsQuery): Promise<ProductListResponseDto> {
    const { data, total } = await this.productService.findAll(query);
    return {
      data,
      meta: {
        page: query.page || 1,
        pageSize: query.pageSize || 20,
        total,
      },
    };
  }

  @Get(':id')
  @ApiOperation({ summary: '查询商品详情' })
  @ApiResponse({
    status: 200,
    description: '查询成功',
    type: ProductDto,
  })
  async findOne(@Param('id') id: string): Promise<ProductDto> {
    return this.productService.findOne(id);
  }
}
```

#### 4.5.4 Fastify 适配器配置

```typescript
// main.ts
import { NestFactory } from '@nestjs/core';
import { FastifyAdapter, NestFastifyApplication } from '@nestjs/platform-fastify';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  // 使用 Fastify 适配器
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter({
      logger: true,
    }),
  );

  // 配置 Swagger
  const config = new DocumentBuilder()
    .setTitle('微信小程序商城 API')
    .setDescription('API 文档')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api-docs', app, document);

  // 启用 CORS
  app.enableCors();

  await app.listen(9000, '0.0.0.0');
  console.log(`Application is running on: ${await app.getUrl()}`);
}

bootstrap();
```

#### 4.5.5 核心接口序列化配置示例

以下是核心业务接口的 DTO 设计示例：

```typescript
// dto/order.dto.ts
import { ApiProperty } from '@nestjs/swagger';

export class OrderItemDto {
  @ApiProperty({ description: '商品名称' })
  name: string;

  @ApiProperty({ description: '商品图片' })
  thumbnail: string;

  @ApiProperty({ description: '单价', type: 'number' })
  price: number;

  @ApiProperty({ description: '数量', type: 'integer' })
  quantity: number;

  @ApiProperty({ description: '小计', type: 'number' })
  subtotal: number;
}

export class OrderDto {
  @ApiProperty({ description: '订单 ID' })
  id: string;

  @ApiProperty({ description: '订单编号' })
  orderNo: string;

  @ApiProperty({ description: '订单状态' })
  status: string;

  @ApiProperty({ description: '订单商品', type: [OrderItemDto] })
  items: OrderItemDto[];

  @ApiProperty({ description: '商品总金额', type: 'number' })
  totalAmount: number;

  @ApiProperty({ description: '优惠金额', type: 'number' })
  discountAmount: number;

  @ApiProperty({ description: '运费', type: 'number' })
  shippingFee: number;

  @ApiProperty({ description: '实付金额', type: 'number' })
  finalAmount: number;

  @ApiProperty({ description: '创建时间' })
  createdAt: string;
}

export class CreateOrderRequestDto {
  @ApiProperty({
    description: '订单商品',
    type: 'array',
    items: {
      type: 'object',
      properties: {
        productId: { type: 'string' },
        skuId: { type: 'string' },
        quantity: { type: 'integer' },
      },
    },
  })
  items: {
    productId: string;
    skuId?: string;
    quantity: number;
  }[];

  @ApiProperty({ description: '收货地址 ID' })
  addressId: string;

  @ApiProperty({ description: '优惠券 ID', required: false })
  couponId?: string;

  @ApiProperty({ description: '订单备注', required: false })
  remark?: string;
}
```

#### 4.5.6 序列化性能优化策略

1. **仅序列化必要字段**: 避免返回过多冗余数据
2. **使用 DTO 转换**: 通过 DTO 类统一数据格式
3. **缓存序列化结果**: 对于高频访问的数据（如商品列表），使用 Redis 缓存序列化后的 JSON
4. **分页查询**: 避免一次性返回大量数据
5. **异步处理**: 对于复杂的数据聚合，使用异步处理

```typescript
// 示例：缓存商品列表序列化结果
@Injectable()
export class ProductService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly redis: RedisService,
  ) {}

  async findAll(query: GetProductsQuery): Promise<{ data: ProductDto[]; total: number }> {
    const cacheKey = `products:list:${JSON.stringify(query)}`;
    
    // 尝试从缓存获取
    const cached = await this.redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // 查询数据库
    const [data, total] = await Promise.all([
      this.prisma.product.findMany({
        where: this.buildWhere(query),
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.product.count({
        where: this.buildWhere(query),
      }),
    ]);

    const result = { data, total };

    // 缓存结果（5 分钟）
    await this.redis.setex(cacheKey, 300, JSON.stringify(result));

    return result;
  }
}
```

### 4.6 接口频率限制

为防止恶意请求，所有接口需配置频率限制：

```typescript
// 使用 @nestjs/throttler
import { ThrottlerModule } from '@nestjs/throttler';

@Module({
  imports: [
    ThrottlerModule.forRoot({
      ttl: 60, // 时间窗口（秒）
      limit: 60, // 最大请求次数
    }),
  ],
})
export class AppModule {}

// 在 Controller 中应用
@UseGuards(ThrottlerGuard)
@Controller('store/products')
export class ProductController {
  // ...
}
```


## 5. 业务逻辑设计

### 5.1 库存管控流程

库存管控是电商系统的核心，需要确保库存数据的准确性和一致性。

#### 5.1.1 库存状态流转

```mermaid
stateDiagram-v2
    [*] --> 可用库存
    可用库存 --> 锁定库存: 创建订单
    锁定库存 --> 已扣减库存: 支付成功
    锁定库存 --> 可用库存: 订单取消/支付超时
    已扣减库存 --> 可用库存: 退款完成
```

#### 5.1.2 库存操作实现

```typescript
// inventory.service.ts
@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 锁定库存（创建订单时）
   */
  async lockStock(items: { productId: string; skuId?: string; quantity: number }[]): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      for (const item of items) {
        if (item.skuId) {
          // SKU 库存
          const sku = await tx.productSku.findUnique({
            where: { id: item.skuId },
            select: { stock: true },
          });

          if (!sku || sku.stock < item.quantity) {
            throw new BusinessException('库存不足');
          }

          // 锁定库存（减少可用库存，但不实际扣减）
          await tx.productSku.update({
            where: { id: item.skuId },
            data: { stock: { decrement: item.quantity } },
          });
        } else {
          // 商品库存
          const product = await tx.product.findUnique({
            where: { id: item.productId },
            select: { stock: true },
          });

          if (!product || product.stock < item.quantity) {
            throw new BusinessException('库存不足');
          }

          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }
    });
  }

  /**
   * 释放库存（订单取消时）
   */
  async releaseStock(orderId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const orderItems = await tx.orderItem.findMany({
        where: { orderId },
      });

      for (const item of orderItems) {
        if (item.skuId) {
          await tx.productSku.update({
            where: { id: item.skuId },
            data: { stock: { increment: item.quantity } },
          });
        } else {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { increment: item.quantity } },
          });
        }
      }
    });
  }

  /**
   * 扣减库存（支付成功时）
   * 注意：库存已在创建订单时锁定，此处仅更新销量
   */
  async deductStock(orderId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const orderItems = await tx.orderItem.findMany({
        where: { orderId },
      });

      for (const item of orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: { sales: { increment: item.quantity } },
        });
      }
    });
  }

  /**
   * 检查库存预警
   */
  async checkStockAlert(): Promise<Product[]> {
    return this.prisma.product.findMany({
      where: {
        stock: { lte: this.prisma.product.fields.stockAlert },
        status: 'active',
      },
    });
  }
}
```

### 5.2 优惠计算流程

优惠计算需要按照固定顺序执行，确保计算结果的准确性。

#### 5.2.1 优惠计算顺序

```mermaid
graph LR
    A[商品原价] --> B[多件阶梯折扣]
    B --> C[优惠券抵扣]
    C --> D[运费计算]
    D --> E[最终实付金额]
```

#### 5.2.2 优惠计算实现

```typescript
// discount.service.ts
@Injectable()
export class DiscountService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly shippingService: ShippingService,
  ) {}

  /**
   * 计算订单优惠
   */
  async calculateDiscount(params: {
    items: { productId: string; skuId?: string; quantity: number }[];
    customerId: string;
    couponId?: string;
    addressId: string;
  }): Promise<{
    totalAmount: number;
    discountAmount: number;
    shippingFee: number;
    finalAmount: number;
    breakdown: {
      multiDiscount: number;
      couponDiscount: number;
    };
  }> {
    // 1. 计算商品原价
    let totalAmount = 0;
    const itemDetails = [];

    for (const item of params.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
        include: { skus: true },
      });

      let price = product.price;
      if (item.skuId) {
        const sku = product.skus.find((s) => s.id === item.skuId);
        price = sku.price;
      }

      const subtotal = price * item.quantity;
      totalAmount += subtotal;

      itemDetails.push({
        productId: item.productId,
        skuId: item.skuId,
        price,
        quantity: item.quantity,
        subtotal,
      });
    }

    // 2. 应用多件折扣规则
    const multiDiscount = await this.applyMultiDiscount(itemDetails);

    // 3. 应用优惠券
    let couponDiscount = 0;
    if (params.couponId) {
      couponDiscount = await this.applyCoupon(
        params.couponId,
        params.customerId,
        totalAmount - multiDiscount,
        itemDetails,
      );
    }

    // 4. 计算运费
    const shippingFee = await this.shippingService.calculateShippingFee({
      items: itemDetails,
      addressId: params.addressId,
      orderAmount: totalAmount - multiDiscount - couponDiscount,
    });

    // 5. 计算最终金额
    const discountAmount = multiDiscount + couponDiscount;
    const finalAmount = totalAmount - discountAmount + shippingFee;

    return {
      totalAmount,
      discountAmount,
      shippingFee,
      finalAmount,
      breakdown: {
        multiDiscount,
        couponDiscount,
      },
    };
  }

  /**
   * 应用多件折扣规则
   */
  private async applyMultiDiscount(items: any[]): Promise<number> {
    const activeRules = await this.prisma.discountRule.findMany({
      where: {
        isActive: true,
        type: 'multi_buy',
        startAt: { lte: new Date() },
        endAt: { gte: new Date() },
      },
    });

    let maxDiscount = 0;

    for (const rule of activeRules) {
      const discount = this.calculateMultiDiscount(items, rule);
      maxDiscount = Math.max(maxDiscount, discount);
    }

    return maxDiscount;
  }

  /**
   * 应用优惠券
   */
  private async applyCoupon(
    couponId: string,
    customerId: string,
    orderAmount: number,
    items: any[],
  ): Promise<number> {
    // 查询用户优惠券
    const customerCoupon = await this.prisma.customerCoupon.findFirst({
      where: {
        customerId,
        couponId,
        status: 'unused',
        expiredAt: { gte: new Date() },
      },
      include: { coupon: true },
    });

    if (!customerCoupon) {
      throw new BusinessException('优惠券不可用');
    }

    const coupon = customerCoupon.coupon;

    // 校验使用门槛
    if (coupon.threshold && orderAmount < coupon.threshold) {
      throw new BusinessException(`订单金额需满 ${coupon.threshold} 元才可使用`);
    }

    // 校验适用范围
    if (coupon.scope) {
      const scope = coupon.scope as any;
      const applicableItems = items.filter((item) => {
        if (scope.type === 'category') {
          // 校验商品分类
          return scope.ids.includes(item.product.categoryId);
        } else if (scope.type === 'product') {
          // 校验商品 ID
          return scope.ids.includes(item.productId);
        }
        return false;
      });

      if (applicableItems.length === 0) {
        throw new BusinessException('优惠券不适用于当前商品');
      }
    }

    // 计算优惠金额
    let discount = 0;
    if (coupon.type === 'discount') {
      // 折扣券
      discount = orderAmount * (1 - Number(coupon.value));
    } else {
      // 满减券、无门槛券等
      discount = Math.min(Number(coupon.value), orderAmount);
    }

    return discount;
  }
}
```

### 5.3 订单状态机

订单状态流转需要严格控制，确保业务逻辑的正确性。

#### 5.3.1 订单状态流转图

```mermaid
stateDiagram-v2
    [*] --> pending: 创建订单
    pending --> paid: 支付成功
    pending --> cancelled: 取消订单/支付超时
    paid --> shipped: 商家发货
    shipped --> completed: 用户确认收货/自动确认
    paid --> refunding: 申请售后
    shipped --> refunding: 申请售后
    refunding --> refunded: 退款完成
    refunding --> paid: 拒绝售后
    refunding --> shipped: 拒绝售后
    cancelled --> [*]
    completed --> [*]
    refunded --> [*]
```

#### 5.3.2 订单状态流转实现

```typescript
// order.service.ts
@Injectable()
export class OrderService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly inventoryService: InventoryService,
    private readonly notificationService: NotificationService,
  ) {}

  /**
   * 创建订单
   */
  async createOrder(params: CreateOrderRequest, customerId: string): Promise<Order> {
    return this.prisma.$transaction(async (tx) => {
      // 1. 锁定库存
      await this.inventoryService.lockStock(params.items);

      // 2. 计算优惠
      const discount = await this.discountService.calculateDiscount({
        ...params,
        customerId,
      });

      // 3. 创建订单
      const order = await tx.order.create({
        data: {
          orderNo: this.generateOrderNo(),
          customerId,
          status: 'pending',
          totalAmount: discount.totalAmount,
          discountAmount: discount.discountAmount,
          shippingFee: discount.shippingFee,
          finalAmount: discount.finalAmount,
          addressId: params.addressId,
          remark: params.remark,
          items: {
            create: params.items.map((item) => ({
              productId: item.productId,
              skuId: item.skuId,
              quantity: item.quantity,
              // ... 其他字段
            })),
          },
        },
      });

      // 4. 标记优惠券为已使用（如果有）
      if (params.couponId) {
        await tx.customerCoupon.updateMany({
          where: {
            customerId,
            couponId: params.couponId,
            status: 'unused',
          },
          data: {
            status: 'used',
            usedAt: new Date(),
          },
        });
      }

      return order;
    });
  }

  /**
   * 支付成功回调
   */
  async handlePaymentSuccess(orderId: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      // 1. 更新订单状态
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'paid',
          paidAt: new Date(),
        },
      });

      // 2. 更新支付记录
      await tx.payment.update({
        where: { orderId },
        data: {
          status: 'success',
          paidAt: new Date(),
        },
      });

      // 3. 扣减库存（更新销量）
      await this.inventoryService.deductStock(orderId);

      // 4. 发送通知
      await this.notificationService.sendOrderPaidNotification(orderId);
    });
  }

  /**
   * 取消订单
   */
  async cancelOrder(orderId: string, reason?: string): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });

      if (order.status !== 'pending') {
        throw new BusinessException('订单状态不允许取消');
      }

      // 1. 更新订单状态
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'cancelled',
          cancelledAt: new Date(),
        },
      });

      // 2. 释放库存
      await this.inventoryService.releaseStock(orderId);

      // 3. 退回优惠券（如果有）
      // TODO: 实现优惠券退回逻辑
    });
  }

  /**
   * 订单发货
   */
  async shipOrder(orderId: string, params: ShipOrderRequest): Promise<void> {
    await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findUnique({ where: { id: orderId } });

      if (order.status !== 'paid') {
        throw new BusinessException('订单状态不允许发货');
      }

      // 1. 更新订单状态
      await tx.order.update({
        where: { id: orderId },
        data: {
          status: 'shipped',
          shippedAt: new Date(),
        },
      });

      // 2. 创建物流记录
      await tx.shipment.create({
        data: {
          orderId,
          expressCompanyId: params.expressCompanyId,
          trackingNo: params.trackingNo,
          status: 'pending',
          shippedAt: new Date(),
        },
      });

      // 3. 发送通知
      await this.notificationService.sendOrderShippedNotification(orderId);
    });
  }

  /**
   * 自动确认收货（定时任务）
   */
  @Cron('0 0 * * *') // 每天凌晨执行
  async autoConfirmOrders(): Promise<void> {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const orders = await this.prisma.order.findMany({
      where: {
        status: 'shipped',
        shippedAt: { lte: sevenDaysAgo },
      },
    });

    for (const order of orders) {
      await this.prisma.order.update({
        where: { id: order.id },
        data: {
          status: 'completed',
          completedAt: new Date(),
        },
      });
    }
  }

  /**
   * 生成订单编号
   */
  private generateOrderNo(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `ORD${timestamp}${random}`;
  }
}
```

### 5.4 支付流程

#### 5.4.1 微信支付流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant M as 小程序
    participant S as 服务端
    participant W as 微信支付
    
    U->>M: 点击支付
    M->>S: POST /store/payments/wechat
    S->>S: 创建支付记录
    S->>W: 统一下单 API
    W-->>S: 返回预支付交易会话标识
    S-->>M: 返回支付参数
    M->>W: 调起微信支付
    U->>W: 输入密码完成支付
    W-->>M: 支付结果
    W->>S: 支付结果通知
    S->>S: 更新订单状态
    S->>S: 扣减库存
    S-->>W: 确认接收通知
    S->>M: 推送订阅消息
```

#### 5.4.2 微信支付实现

```typescript
// payment.service.ts
@Injectable()
export class PaymentService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly wechatService: WechatService,
    private readonly orderService: OrderService,
  ) {}

  /**
   * 创建微信支付
   */
  async createWechatPayment(orderId: string, openId: string): Promise<any> {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: { customer: true },
    });

    if (order.status !== 'pending') {
      throw new BusinessException('订单状态不允许支付');
    }

    // 1. 创建支付记录
    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        paymentNo: this.generatePaymentNo(),
        method: 'wechat',
        amount: order.finalAmount,
        status: 'pending',
      },
    });

    // 2. 调用微信统一下单 API
    const wechatPayParams = await this.wechatService.createJsapiPayment({
      openId,
      outTradeNo: payment.paymentNo,
      totalFee: Math.round(Number(order.finalAmount) * 100), // 转换为分
      body: `订单${order.orderNo}`,
      notifyUrl: `${process.env.API_URL}/store/payments/wechat/callback`,
    });

    return {
      paymentNo: payment.paymentNo,
      wechatPayParams,
    };
  }

  /**
   * 微信支付回调
   */
  async handleWechatCallback(data: any): Promise<string> {
    // 1. 验证签名
    const isValid = this.wechatService.verifySignature(data);
    if (!isValid) {
      throw new BusinessException('签名验证失败');
    }

    // 2. 查询支付记录
    const payment = await this.prisma.payment.findUnique({
      where: { paymentNo: data.out_trade_no },
    });

    if (!payment) {
      throw new BusinessException('支付记录不存在');
    }

    if (payment.status === 'success') {
      // 已处理过，直接返回成功
      return this.buildWechatCallbackResponse(true);
    }

    // 3. 更新支付记录
    await this.prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'success',
        transactionId: data.transaction_id,
        paidAt: new Date(),
      },
    });

    // 4. 处理订单支付成功
    await this.orderService.handlePaymentSuccess(payment.orderId);

    return this.buildWechatCallbackResponse(true);
  }

  /**
   * 退款
   */
  async refund(orderId: string, refundAmount: number, reason: string): Promise<void> {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment || payment.status !== 'success') {
      throw new BusinessException('支付记录不存在或状态异常');
    }

    // 调用微信退款 API
    await this.wechatService.refund({
      transactionId: payment.transactionId,
      outRefundNo: this.generateRefundNo(),
      totalFee: Math.round(Number(payment.amount) * 100),
      refundFee: Math.round(refundAmount * 100),
      refundDesc: reason,
    });
  }

  private generatePaymentNo(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `PAY${timestamp}${random}`;
  }

  private generateRefundNo(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `REF${timestamp}${random}`;
  }

  private buildWechatCallbackResponse(success: boolean): string {
    if (success) {
      return '<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>';
    } else {
      return '<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[ERROR]]></return_msg></xml>';
    }
  }
}
```

### 5.5 售后流程

#### 5.5.1 售后状态流转

```mermaid
stateDiagram-v2
    [*] --> pending: 用户申请售后
    pending --> approved: 商家同意
    pending --> rejected: 商家拒绝
    approved --> returning: 用户填写退货物流
    returning --> completed: 商家确认收货并退款
    rejected --> [*]
    completed --> [*]
```

#### 5.5.2 售后处理实现

```typescript
// after-sale.service.ts
@Injectable()
export class AfterSaleService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly paymentService: PaymentService,
    private readonly inventoryService: InventoryService,
  ) {}

  /**
   * 创建售后申请
   */
  async createAfterSale(params: CreateAfterSaleRequest, customerId: string): Promise<AfterSale> {
    const order = await this.prisma.order.findUnique({
      where: { id: params.orderId },
    });

    if (!order || order.customerId !== customerId) {
      throw new BusinessException('订单不存在');
    }

    if (!['paid', 'shipped', 'completed'].includes(order.status)) {
      throw new BusinessException('订单状态不允许申请售后');
    }

    return this.prisma.afterSale.create({
      data: {
        afterSaleNo: this.generateAfterSaleNo(),
        orderId: params.orderId,
        type: params.type,
        reason: params.reason,
        description: params.description,
        images: params.images,
        refundAmount: params.refundAmount,
        status: 'pending',
      },
    });
  }

  /**
   * 审核售后申请
   */
  async auditAfterSale(id: string, approved: boolean, rejectReason?: string): Promise<void> {
    const afterSale = await this.prisma.afterSale.findUnique({
      where: { id },
    });

    if (afterSale.status !== 'pending') {
      throw new BusinessException('售后状态不允许审核');
    }

    if (approved) {
      await this.prisma.afterSale.update({
        where: { id },
        data: { status: afterSale.type === 'refund_only' ? 'completed' : 'approved' },
      });

      // 如果是仅退款，直接退款
      if (afterSale.type === 'refund_only') {
        await this.processRefund(id);
      }
    } else {
      await this.prisma.afterSale.update({
        where: { id },
        data: {
          status: 'rejected',
          rejectReason,
        },
      });
    }
  }

  /**
   * 确认收到退货并退款
   */
  async confirmReturn(id: string): Promise<void> {
    const afterSale = await this.prisma.afterSale.findUnique({
      where: { id },
    });

    if (afterSale.status !== 'returning') {
      throw new BusinessException('售后状态不允许确认收货');
    }

    await this.prisma.afterSale.update({
      where: { id },
      data: { status: 'completed' },
    });

    await this.processRefund(id);
  }

  /**
   * 处理退款
   */
  private async processRefund(afterSaleId: string): Promise<void> {
    const afterSale = await this.prisma.afterSale.findUnique({
      where: { id: afterSaleId },
      include: { order: true },
    });

    // 1. 调用支付退款
    await this.paymentService.refund(
      afterSale.orderId,
      Number(afterSale.refundAmount),
      afterSale.reason,
    );

    // 2. 恢复库存
    await this.inventoryService.releaseStock(afterSale.orderId);

    // 3. 更新售后记录
    await this.prisma.afterSale.update({
      where: { id: afterSaleId },
      data: { refundedAt: new Date() },
    });
  }

  private generateAfterSaleNo(): string {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `AS${timestamp}${random}`;
  }
}
```



## 6. 扩展功能设计（方案 B）

### 6.1 数据分析平台

#### 6.1.1 数据分析表设计

```prisma
// ==================== 财务管理相关模型 ====================

// 发票表
model Invoice {
  id            String    @id @default(cuid())
  invoiceNo     String    @unique @map("invoice_no") // 发票号码
  orderId       String    @map("order_id")
  order         Order     @relation(fields: [orderId], references: [id])
  type          String    @default("electronic") // 发票类型：electronic（电子发票）、paper（纸质发票）
  title         String // 发票抬头
  taxNo         String? // 纳税人识别号
  amount        Decimal   @db.Decimal(10, 2) // 发票金额
  taxAmount     Decimal   @default(0) @db.Decimal(10, 2) @map("tax_amount") // 税额
  status        String    @default("pending") // 状态：pending（待开具）、issued（已开具）、cancelled（已作废）
  issuedAt      DateTime? @map("issued_at") // 开具时间
  fileUrl       String?   @map("file_url") // 发票文件 URL
  remark        String? // 备注
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  @@map("invoices")
  @@index([orderId])
  @@index([status])
  @@index([invoiceNo])
}

// 结算表
model Settlement {
  id              String    @id @default(cuid())
  settlementNo    String    @unique @map("settlement_no") // 结算单号
  type            String // 结算类型：daily（日结）、weekly（周结）、monthly（月结）
  startDate       DateTime  @map("start_date") // 结算开始日期
  endDate         DateTime  @map("end_date") // 结算结束日期
  orderCount      Int       @default(0) @map("order_count") // 订单数量
  totalAmount     Decimal   @db.Decimal(15, 2) @map("total_amount") // 总金额
  refundAmount    Decimal   @default(0) @db.Decimal(15, 2) @map("refund_amount") // 退款金额
  feeAmount       Decimal   @default(0) @db.Decimal(15, 2) @map("fee_amount") // 手续费
  settlementAmount Decimal  @db.Decimal(15, 2) @map("settlement_amount") // 实际结算金额
  status          String    @default("pending") // 状态：pending（待结算）、processing（结算中）、completed（已完成）
  settledAt       DateTime? @map("settled_at") // 结算时间
  remark          String? // 备注
  createdAt       DateTime  @default(now()) @map("created_at")
  updatedAt       DateTime  @updatedAt @map("updated_at")
  
  @@map("settlements")
  @@index([type])
  @@index([status])
  @@index([startDate, endDate])
}

// 账户余额表
model AccountBalance {
  id            String   @id @default(cuid())
  accountType   String   @map("account_type") // 账户类型：platform（平台账户）、merchant（商户账户）
  accountId     String   @map("account_id") // 账户 ID
  balance       Decimal  @default(0) @db.Decimal(15, 2) // 可用余额
  frozenBalance Decimal  @default(0) @db.Decimal(15, 2) @map("frozen_balance") // 冻结余额
  totalBalance  Decimal  @default(0) @db.Decimal(15, 2) @map("total_balance") // 总余额
  currency      String   @default("CNY") // 币种
  lastUpdated   DateTime @default(now()) @map("last_updated") // 最后更新时间
  version       Int      @default(1) // 版本号（乐观锁）
  
  // 关联关系
  transactionRecords TransactionRecord[]
  
  @@map("account_balances")
  @@unique([accountType, accountId])
  @@index([accountType])
}

// 交易记录表
model TransactionRecord {
  id              String         @id @default(cuid())
  transactionNo   String         @unique @map("transaction_no") // 交易流水号
  accountId       String         @map("account_id")
  account         AccountBalance @relation(fields: [accountId], references: [id])
  type            String // 交易类型：income（收入）、expense（支出）、freeze（冻结）、unfreeze（解冻）
  category        String // 交易分类：payment（支付）、refund（退款）、settlement（结算）、fee（手续费）
  amount          Decimal        @db.Decimal(15, 2) // 交易金额
  balanceBefore   Decimal        @db.Decimal(15, 2) @map("balance_before") // 交易前余额
  balanceAfter    Decimal        @db.Decimal(15, 2) @map("balance_after") // 交易后余额
  relatedId       String?        @map("related_id") // 关联 ID（订单 ID、退款 ID 等）
  relatedType     String?        @map("related_type") // 关联类型
  description     String // 交易描述
  operatorId      String?        @map("operator_id") // 操作员 ID
  remark          String? // 备注
  createdAt       DateTime       @default(now()) @map("created_at")
  
  @@map("transaction_records")
  @@index([accountId])
  @@index([type])
  @@index([category])
  @@index([relatedId, relatedType])
  @@index([createdAt])
}

// 退款记录表
model RefundRecord {
  id            String    @id @default(cuid())
  refundNo      String    @unique @map("refund_no") // 退款单号
  orderId       String    @map("order_id")
  order         Order     @relation(fields: [orderId], references: [id])
  afterSaleId   String?   @map("after_sale_id")
  afterSale     AfterSale? @relation(fields: [afterSaleId], references: [id])
  refundAmount  Decimal   @db.Decimal(10, 2) @map("refund_amount") // 退款金额
  refundFee     Decimal   @default(0) @db.Decimal(10, 2) @map("refund_fee") // 退款手续费
  actualAmount  Decimal   @db.Decimal(10, 2) @map("actual_amount") // 实际退款金额
  refundMethod  String    @map("refund_method") // 退款方式：original（原路退回）、manual（人工退款）
  status        String    @default("pending") // 状态：pending（待退款）、processing（退款中）、success（成功）、failed（失败）
  thirdPartyNo  String?   @map("third_party_no") // 第三方退款单号
  reason        String // 退款原因
  processedAt   DateTime? @map("processed_at") // 处理时间
  completedAt   DateTime? @map("completed_at") // 完成时间
  remark        String? // 备注
  createdAt     DateTime  @default(now()) @map("created_at")
  updatedAt     DateTime  @updatedAt @map("updated_at")
  
  @@map("refund_records")
  @@index([orderId])
  @@index([afterSaleId])
  @@index([status])
  @@index([refundNo])
}

// ==================== 营销扩展相关模型 ====================

// 积分表
model Point {
  id            String   @id @default(cuid())
  customerId    String   @unique @map("customer_id")
  customer      Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  totalPoints   Int      @default(0) @map("total_points") // 总积分
  usedPoints    Int      @default(0) @map("used_points") // 已使用积分
  availablePoints Int    @default(0) @map("available_points") // 可用积分
  expiredPoints Int      @default(0) @map("expired_points") // 已过期积分
  level         String   @default("bronze") // 积分等级：bronze（青铜）、silver（白银）、gold（黄金）、platinum（白金）
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  pointLogs     PointLog[]
  
  @@map("points")
}

// 积分日志表
model PointLog {
  id          String   @id @default(cuid())
  customerId  String   @map("customer_id")
  pointId     String   @map("point_id")
  point       Point    @relation(fields: [pointId], references: [id], onDelete: Cascade)
  type        String // 类型：earn（获得）、use（使用）、expire（过期）、refund（退回）
  amount      Int // 积分数量（正数为增加，负数为减少）
  balance     Int // 操作后余额
  source      String // 来源：order（订单）、activity（活动）、manual（手动）、signin（签到）
  sourceId    String?  @map("source_id") // 来源 ID
  description String // 描述
  expiredAt   DateTime? @map("expired_at") // 过期时间（仅获得积分时有效）
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("point_logs")
  @@index([customerId])
  @@index([pointId])
  @@index([type])
  @@index([source])
  @@index([createdAt])
}

// 会员等级表
model MemberLevel {
  id            String   @id @default(cuid())
  name          String   @unique // 等级名称
  level         Int      @unique // 等级数值（数字越大等级越高）
  minPoints     Int      @map("min_points") // 最低积分要求
  maxPoints     Int?     @map("max_points") // 最高积分限制
  discountRate  Decimal  @default(1.0) @db.Decimal(3, 2) @map("discount_rate") // 折扣率（1.0 为无折扣）
  benefits      Json? // 会员权益（JSON 格式）
  icon          String? // 等级图标
  color         String? // 等级颜色
  isActive      Boolean  @default(true) @map("is_active")
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  @@map("member_levels")
  @@index([level])
  @@index([minPoints])
}

// 积分规则表
model PointRule {
  id          String   @id @default(cuid())
  name        String // 规则名称
  type        String // 规则类型：order（订单）、signin（签到）、activity（活动）、referral（推荐）
  condition   Json // 触发条件（JSON 格式）
  reward      Json // 奖励规则（JSON 格式）
  maxDaily    Int?     @map("max_daily") // 每日最大获得次数
  maxTotal    Int?     @map("max_total") // 总最大获得次数
  startAt     DateTime @map("start_at") // 开始时间
  endAt       DateTime? @map("end_at") // 结束时间
  isActive    Boolean  @default(true) @map("is_active")
  priority    Int      @default(0) // 优先级（数字越大优先级越高）
  description String? // 规则描述
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("point_rules")
  @@index([type])
  @@index([isActive])
  @@index([startAt, endAt])
}

// 礼品卡表
model GiftCard {
  id            String   @id @default(cuid())
  cardNo        String   @unique @map("card_no") // 卡号
  customerId    String?  @map("customer_id")
  customer      Customer? @relation(fields: [customerId], references: [id])
  type          String // 类型：fixed（固定金额）、variable（可变金额）
  faceValue     Decimal  @db.Decimal(10, 2) @map("face_value") // 面值
  balance       Decimal  @db.Decimal(10, 2) // 余额
  status        String   @default("active") // 状态：active（有效）、used（已用完）、expired（已过期）、frozen（已冻结）
  source        String // 来源：purchase（购买）、gift（赠送）、activity（活动）、manual（手动发放）
  sourceId      String?  @map("source_id") // 来源 ID
  password      String? // 卡密（加密存储）
  expiredAt     DateTime? @map("expired_at") // 过期时间
  activatedAt   DateTime? @map("activated_at") // 激活时间
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  usageLogs     GiftCardUsageLog[]
  
  @@map("gift_cards")
  @@index([customerId])
  @@index([status])
  @@index([cardNo])
}

// 礼品卡使用记录表
model GiftCardUsageLog {
  id          String   @id @default(cuid())
  giftCardId  String   @map("gift_card_id")
  giftCard    GiftCard @relation(fields: [giftCardId], references: [id])
  orderId     String?  @map("order_id")
  type        String // 类型：use（使用）、refund（退回）
  amount      Decimal  @db.Decimal(10, 2) // 使用金额
  balanceBefore Decimal @db.Decimal(10, 2) @map("balance_before") // 使用前余额
  balanceAfter  Decimal @db.Decimal(10, 2) @map("balance_after") // 使用后余额
  description String // 描述
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("gift_card_usage_logs")
  @@index([giftCardId])
  @@index([orderId])
  @@index([type])
}

// 商品推荐表
model ProductRecommendation {
  id          String   @id @default(cuid())
  customerId  String   @map("customer_id")
  customer    Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  productId   String   @map("product_id")
  product     Product  @relation(fields: [productId], references: [id])
  type        String // 推荐类型：viewed（浏览过的）、similar（相似商品）、hot（热门商品）、personalized（个性化推荐）
  score       Decimal  @default(0) @db.Decimal(5, 4) // 推荐分数（0-1）
  reason      String? // 推荐理由
  algorithm   String? // 推荐算法
  isClicked   Boolean  @default(false) @map("is_clicked") // 是否已点击
  clickedAt   DateTime? @map("clicked_at") // 点击时间
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("product_recommendations")
  @@unique([customerId, productId, type])
  @@index([customerId])
  @@index([productId])
  @@index([type])
  @@index([score])
}

// 用户标签表
model UserTag {
  id          String   @id @default(cuid())
  customerId  String   @map("customer_id")
  customer    Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  tagName     String   @map("tag_name") // 标签名称
  tagValue    String?  @map("tag_value") // 标签值
  source      String // 标签来源：system（系统生成）、manual（手动添加）、behavior（行为分析）
  confidence  Decimal? @default(1.0) @db.Decimal(3, 2) // 置信度（0-1）
  expiredAt   DateTime? @map("expired_at") // 过期时间
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("user_tags")
  @@unique([customerId, tagName])
  @@index([customerId])
  @@index([tagName])
  @@index([source])
}

// 营销活动表
model MarketingCampaign {
  id            String   @id @default(cuid())
  name          String // 活动名称
  type          String // 活动类型：discount（折扣）、gift（赠品）、points（积分）、lottery（抽奖）
  description   String? // 活动描述
  rules         Json // 活动规则（JSON 格式）
  targetAudience Json? @map("target_audience") // 目标受众（JSON 格式）
  budget        Decimal? @db.Decimal(15, 2) // 活动预算
  spent         Decimal  @default(0) @db.Decimal(15, 2) // 已花费
  maxParticipants Int?   @map("max_participants") // 最大参与人数
  currentParticipants Int @default(0) @map("current_participants") // 当前参与人数
  status        String   @default("draft") // 状态：draft（草稿）、active（进行中）、paused（暂停）、ended（已结束）
  startAt       DateTime @map("start_at") // 开始时间
  endAt         DateTime @map("end_at") // 结束时间
  createdBy     String   @map("created_by") // 创建人
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  participations CampaignParticipation[]
  
  @@map("marketing_campaigns")
  @@index([type])
  @@index([status])
  @@index([startAt, endAt])
}

// 活动参与记录表
model CampaignParticipation {
  id          String            @id @default(cuid())
  campaignId  String            @map("campaign_id")
  campaign    MarketingCampaign @relation(fields: [campaignId], references: [id])
  customerId  String            @map("customer_id")
  customer    Customer          @relation(fields: [customerId], references: [id])
  status      String            @default("participated") // 状态：participated（已参与）、rewarded（已获奖）、completed（已完成）
  reward      Json? // 奖励内容（JSON 格式）
  metadata    Json? // 额外数据（JSON 格式）
  participatedAt DateTime       @default(now()) @map("participated_at")
  rewardedAt  DateTime?         @map("rewarded_at")
  
  @@map("campaign_participations")
  @@unique([campaignId, customerId])
  @@index([campaignId])
  @@index([customerId])
  @@index([status])
}

// ==================== 数据分析相关模型 ====================

// 用户行为记录表
model UserBehavior {
  id         String   @id @default(cuid())
  customerId String?  @map("customer_id") // 可为空（未登录用户）
  customer   Customer? @relation(fields: [customerId], references: [id])
  sessionId  String   @map("session_id") // 会话 ID
  eventType  String   @map("event_type") // 事件类型：page_view、product_view、add_to_cart、search、purchase
  eventData  Json     @map("event_data") // 事件数据（JSON 格式）
  page       String? // 页面路径
  referrer   String? // 来源页面
  userAgent  String?  @map("user_agent") // 用户代理
  ip         String? // IP 地址
  createdAt  DateTime @default(now()) @map("created_at")
  
  @@map("user_behaviors")
  @@index([customerId])
  @@index([eventType])
  @@index([createdAt])
  @@index([sessionId])
}

// 商品浏览记录表
model ProductView {
  id         String   @id @default(cuid())
  productId  String   @map("product_id")
  product    Product  @relation(fields: [productId], references: [id])
  customerId String?  @map("customer_id")
  customer   Customer? @relation(fields: [customerId], references: [id])
  sessionId  String   @map("session_id")
  source     String? // 来源：search（搜索）、category（分类）、recommend（推荐）、direct（直接访问）
  duration   Int      @default(0) // 停留时长（秒）
  createdAt  DateTime @default(now()) @map("created_at")
  
  @@map("product_views")
  @@index([productId])
  @@index([customerId])
  @@index([createdAt])
}

// 搜索日志表
model SearchLog {
  id         String   @id @default(cuid())
  customerId String?  @map("customer_id")
  customer   Customer? @relation(fields: [customerId], references: [id])
  keyword    String // 搜索关键词
  resultCount Int     @map("result_count") // 搜索结果数量
  hasClick   Boolean  @default(false) @map("has_click") // 是否点击了搜索结果
  clickedProductId String? @map("clicked_product_id") // 点击的商品 ID
  createdAt  DateTime @default(now()) @map("created_at")
  
  @@map("search_logs")
  @@index([keyword])
  @@index([customerId])
  @@index([createdAt])
}

// 转化漏斗数据表
model ConversionFunnel {
  id         String   @id @default(cuid())
  date       DateTime // 统计日期
  step       String // 漏斗步骤：visit（访问）、view_product（浏览商品）、add_cart（加购）、create_order（下单）、pay（支付）
  userCount  Int      @map("user_count") // 用户数
  orderCount Int      @default(0) @map("order_count") // 订单数（仅 pay 步骤有值）
  amount     Decimal  @default(0) @db.Decimal(10, 2) // 金额（仅 pay 步骤有值）
  createdAt  DateTime @default(now()) @map("created_at")
  
  @@map("conversion_funnels")
  @@unique([date, step])
  @@index([date])
}

// 数据大屏统计表（实时数据）
model DashboardStats {
  id            String   @id @default(cuid())
  date          DateTime @unique // 统计日期
  totalSales    Decimal  @default(0) @db.Decimal(10, 2) @map("total_sales") // 总销售额
  totalOrders   Int      @default(0) @map("total_orders") // 总订单数
  totalUsers    Int      @default(0) @map("total_users") // 总用户数
  newUsers      Int      @default(0) @map("new_users") // 新增用户数
  activeUsers   Int      @default(0) @map("active_users") // 活跃用户数
  avgOrderValue Decimal  @default(0) @db.Decimal(10, 2) @map("avg_order_value") // 客单价
  conversionRate Decimal @default(0) @db.Decimal(5, 2) @map("conversion_rate") // 转化率（%）
  topProducts   Json?    @map("top_products") // 热销商品 TOP 10（JSON 数组）
  topCategories Json?    @map("top_categories") // 热销分类 TOP 5（JSON 数组）
  salesByHour   Json?    @map("sales_by_hour") // 按小时销售额（JSON 数组）
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  @@map("dashboard_stats")
  @@index([date])
}

// ==================== 财务管理相关模型 ====================

// 发票表
model Invoice {
  id          String   @id @default(cuid())
  invoiceNo   String   @unique @map("invoice_no") // 发票号码
  orderId     String   @map("order_id")
  order       Order    @relation(fields: [orderId], references: [id])
  type        String // 发票类型：personal（个人）、company（企业）
  title       String // 发票抬头
  taxNo       String? // 税号（企业发票必填）
  amount      Decimal  @db.Decimal(10, 2) // 发票金额
  status      String   @default("pending") // 状态：pending（待开具）、issued（已开具）、cancelled（已作废）
  issuedAt    DateTime? @map("issued_at") // 开具时间
  fileUrl     String?  @map("file_url") // 发票文件 URL
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("invoices")
  @@index([orderId])
  @@index([status])
}

// 结算表
model Settlement {
  id            String   @id @default(cuid())
  settlementNo  String   @unique @map("settlement_no") // 结算单号
  startDate     DateTime @map("start_date") // 结算开始日期
  endDate       DateTime @map("end_date") // 结算结束日期
  totalOrders   Int      @map("total_orders") // 订单总数
  totalAmount   Decimal  @db.Decimal(10, 2) @map("total_amount") // 总金额
  platformFee   Decimal  @db.Decimal(10, 2) @map("platform_fee") // 平台手续费
  settlementAmount Decimal @db.Decimal(10, 2) @map("settlement_amount") // 结算金额
  status        String   @default("pending") // 状态：pending（待结算）、settled（已结算）
  settledAt     DateTime? @map("settled_at") // 结算时间
  remark        String? // 备注
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  @@map("settlements")
  @@index([status])
  @@index([startDate, endDate])
}

// 账户余额表
model AccountBalance {
  id            String   @id @default(cuid())
  accountType   String   @map("account_type") // 账户类型：main（主账户）、frozen（冻结资金）
  balance       Decimal  @db.Decimal(10, 2) // 余额
  frozenAmount  Decimal  @default(0) @db.Decimal(10, 2) @map("frozen_amount") // 冻结金额
  availableAmount Decimal @db.Decimal(10, 2) @map("available_amount") // 可用金额
  lastTransactionId String? @map("last_transaction_id") // 最后一笔交易 ID
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  @@map("account_balances")
  @@unique([accountType])
}

// 交易记录表
model TransactionRecord {
  id            String   @id @default(cuid())
  transactionNo String   @unique @map("transaction_no") // 交易流水号
  type          String // 交易类型：income（收入）、expense（支出）、freeze（冻结）、unfreeze（解冻）
  category      String // 交易分类：order_payment（订单收款）、refund（退款）、settlement（结算）、fee（手续费）
  amount        Decimal  @db.Decimal(10, 2) // 交易金额
  balanceBefore Decimal  @db.Decimal(10, 2) @map("balance_before") // 交易前余额
  balanceAfter  Decimal  @db.Decimal(10, 2) @map("balance_after") // 交易后余额
  relatedId     String?  @map("related_id") // 关联 ID（订单 ID、退款 ID 等）
  relatedType   String?  @map("related_type") // 关联类型：order、refund、settlement
  description   String // 交易描述
  createdAt     DateTime @default(now()) @map("created_at")
  
  @@map("transaction_records")
  @@index([type])
  @@index([category])
  @@index([relatedId, relatedType])
  @@index([createdAt])
}

// 退款记录表
model RefundRecord {
  id            String   @id @default(cuid())
  refundNo      String   @unique @map("refund_no") // 退款单号
  orderId       String   @map("order_id")
  order         Order    @relation(fields: [orderId], references: [id])
  afterSaleId   String?  @map("after_sale_id") // 售后单 ID
  afterSale     AfterSale? @relation(fields: [afterSaleId], references: [id])
  refundAmount  Decimal  @db.Decimal(10, 2) @map("refund_amount") // 退款金额
  refundFee     Decimal  @default(0) @db.Decimal(10, 2) @map("refund_fee") // 退款手续费
  actualAmount  Decimal  @db.Decimal(10, 2) @map("actual_amount") // 实际退款金额
  method        String // 退款方式：wechat（微信）、alipay（支付宝）、bank（银行卡）
  status        String   @default("pending") // 状态：pending（处理中）、success（成功）、failed（失败）
  thirdPartyNo  String?  @map("third_party_no") // 第三方退款单号
  reason        String // 退款原因
  processedAt   DateTime? @map("processed_at") // 处理时间
  createdAt     DateTime @default(now()) @map("created_at")
  updatedAt     DateTime @updatedAt @map("updated_at")
  
  @@map("refund_records")
  @@index([orderId])
  @@index([status])
  @@index([createdAt])
}

// ==================== 营销扩展相关模型 ====================

// 积分表
model Point {
  id         String   @id @default(cuid())
  customerId String   @unique @map("customer_id")
  customer   Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  totalPoints Int     @default(0) @map("total_points") // 总积分
  usedPoints  Int     @default(0) @map("used_points") // 已使用积分
  availablePoints Int @default(0) @map("available_points") // 可用积分
  expiredPoints Int   @default(0) @map("expired_points") // 已过期积分
  createdAt  DateTime @default(now()) @map("created_at")
  updatedAt  DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  transactions PointTransaction[]
  
  @@map("points")
}

// 会员等级表
model MemberLevel {
  id          String   @id @default(cuid())
  name        String   @unique // 等级名称：青铜、白银、黄金、钻石
  level       Int      @unique // 等级数值（1-10）
  minPoints   Int      @map("min_points") // 最低积分要求
  maxPoints   Int?     @map("max_points") // 最高积分（最高等级为 null）
  benefits    Json // 会员权益（JSON 格式）
  icon        String? // 等级图标
  color       String? // 等级颜色
  isActive    Boolean  @default(true) @map("is_active")
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("member_levels")
  @@index([level])
}

// 积分规则表
model PointRule {
  id          String   @id @default(cuid())
  name        String // 规则名称
  type        String // 规则类型：order（下单）、register（注册）、review（评价）、share（分享）、checkin（签到）
  condition   Json // 触发条件（JSON 格式）
  points      Int // 获得积分数
  maxDaily    Int?     @map("max_daily") // 每日最大获得积分（null 表示无限制）
  maxTotal    Int?     @map("max_total") // 总计最大获得积分（null 表示无限制）
  validDays   Int?     @map("valid_days") // 积分有效天数（null 表示永久有效）
  isActive    Boolean  @default(true) @map("is_active")
  startAt     DateTime? @map("start_at") // 生效时间
  endAt       DateTime? @map("end_at") // 失效时间
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("point_rules")
  @@index([type])
  @@index([isActive])
}

// 积分交易表
model PointTransaction {
  id          String   @id @default(cuid())
  customerId  String   @map("customer_id")
  customer    Customer @relation(fields: [customerId], references: [id])
  pointId     String   @map("point_id")
  point       Point    @relation(fields: [pointId], references: [id])
  type        String // 交易类型：earn（获得）、spend（消费）、expire（过期）、adjust（调整）
  amount      Int // 积分数量（正数为增加，负数为减少）
  balance     Int // 交易后余额
  source      String // 积分来源：order、register、review、share、checkin、manual
  relatedId   String?  @map("related_id") // 关联 ID（订单 ID 等）
  relatedType String?  @map("related_type") // 关联类型
  description String // 交易描述
  expiredAt   DateTime? @map("expired_at") // 过期时间（仅 earn 类型有值）
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("point_transactions")
  @@index([customerId])
  @@index([type])
  @@index([source])
  @@index([createdAt])
}

// 礼品卡表
model GiftCard {
  id          String   @id @default(cuid())
  cardNo      String   @unique @map("card_no") // 卡号
  cardSecret  String   @map("card_secret") // 卡密
  name        String // 礼品卡名称
  amount      Decimal  @db.Decimal(10, 2) // 面值
  balance     Decimal  @db.Decimal(10, 2) // 余额
  status      String   @default("active") // 状态：active（有效）、used（已用完）、expired（已过期）、frozen（已冻结）
  customerId  String?  @map("customer_id") // 绑定用户 ID
  customer    Customer? @relation(fields: [customerId], references: [id])
  activatedAt DateTime? @map("activated_at") // 激活时间
  expiredAt   DateTime? @map("expired_at") // 过期时间
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  transactions GiftCardTransaction[]
  
  @@map("gift_cards")
  @@index([cardNo])
  @@index([customerId])
  @@index([status])
}

// 礼品卡交易表
model GiftCardTransaction {
  id          String   @id @default(cuid())
  giftCardId  String   @map("gift_card_id")
  giftCard    GiftCard @relation(fields: [giftCardId], references: [id])
  type        String // 交易类型：activate（激活）、consume（消费）、refund（退款）
  amount      Decimal  @db.Decimal(10, 2) // 交易金额
  balanceBefore Decimal @db.Decimal(10, 2) @map("balance_before") // 交易前余额
  balanceAfter Decimal @db.Decimal(10, 2) @map("balance_after") // 交易后余额
  orderId     String?  @map("order_id") // 关联订单 ID
  description String // 交易描述
  createdAt   DateTime @default(now()) @map("created_at")
  
  @@map("gift_card_transactions")
  @@index([giftCardId])
  @@index([type])
  @@index([createdAt])
}

// 商品推荐表
model ProductRecommendation {
  id          String   @id @default(cuid())
  customerId  String?  @map("customer_id") // 用户 ID（null 表示通用推荐）
  customer    Customer? @relation(fields: [customerId], references: [id])
  productId   String   @map("product_id")
  product     Product  @relation(fields: [productId], references: [id])
  type        String // 推荐类型：hot（热销）、related（相关）、personal（个性化）、new（新品）
  score       Decimal  @db.Decimal(5, 2) // 推荐分数（0-100）
  reason      String? // 推荐理由
  position    Int      @default(0) // 推荐位置
  isActive    Boolean  @default(true) @map("is_active")
  expiredAt   DateTime? @map("expired_at") // 过期时间
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("product_recommendations")
  @@index([customerId])
  @@index([type])
  @@index([score])
  @@index([isActive])
}

// 用户标签表
model UserTag {
  id          String   @id @default(cuid())
  customerId  String   @map("customer_id")
  customer    Customer @relation(fields: [customerId], references: [id], onDelete: Cascade)
  tagType     String   @map("tag_type") // 标签类型：behavior（行为）、preference（偏好）、demographic（人群）、value（价值）
  tagName     String   @map("tag_name") // 标签名称
  tagValue    String?  @map("tag_value") // 标签值
  confidence  Decimal  @db.Decimal(3, 2) // 置信度（0-1）
  source      String // 标签来源：system（系统生成）、manual（手动添加）、import（导入）
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  @@map("user_tags")
  @@index([customerId])
  @@index([tagType])
  @@index([tagName])
  @@unique([customerId, tagType, tagName])
}

// 营销活动表
model MarketingCampaign {
  id          String   @id @default(cuid())
  name        String // 活动名称
  type        String // 活动类型：flash_sale（限时抢购）、group_buy（团购）、lottery（抽奖）、checkin（签到）、invite（邀请）
  description String?  @db.Text // 活动描述
  rules       Json // 活动规则（JSON 格式）
  rewards     Json // 奖励设置（JSON 格式）
  targetUsers Json? // 目标用户（JSON 格式）
  budget      Decimal? @db.Decimal(10, 2) // 活动预算
  usedBudget  Decimal  @default(0) @db.Decimal(10, 2) @map("used_budget") // 已使用预算
  maxParticipants Int? @map("max_participants") // 最大参与人数
  currentParticipants Int @default(0) @map("current_participants") // 当前参与人数
  status      String   @default("draft") // 状态：draft（草稿）、active（进行中）、paused（暂停）、ended（已结束）
  startAt     DateTime @map("start_at") // 开始时间
  endAt       DateTime @map("end_at") // 结束时间
  createdAt   DateTime @default(now()) @map("created_at")
  updatedAt   DateTime @updatedAt @map("updated_at")
  
  // 关联关系
  participations CampaignParticipation[]
  
  @@map("marketing_campaigns")
  @@index([type])
  @@index([status])
  @@index([startAt, endAt])
}

// 活动参与记录表
model CampaignParticipation {
  id          String            @id @default(cuid())
  campaignId  String            @map("campaign_id")
  campaign    MarketingCampaign @relation(fields: [campaignId], references: [id])
  customerId  String            @map("customer_id")
  customer    Customer          @relation(fields: [customerId], references: [id])
  status      String            @default("participated") // 状态：participated（已参与）、rewarded（已获奖）、completed（已完成）
  rewardType  String?           @map("reward_type") // 奖励类型：coupon（优惠券）、points（积分）、gift（礼品）、discount（折扣）
  rewardValue Json?             @map("reward_value") // 奖励内容（JSON 格式）
  participationData Json?       @map("participation_data") // 参与数据（JSON 格式）
  rewardedAt  DateTime?         @map("rewarded_at") // 获奖时间
  createdAt   DateTime          @default(now()) @map("created_at")
  
  @@map("campaign_participations")
  @@index([campaignId])
  @@index([customerId])
  @@index([status])
  @@unique([campaignId, customerId])
}
```

### 3.3 数据库表关系图（完整版）

```mermaid
erDiagram
    %% 用户相关
    Customer ||--o{ Order : places
    Customer ||--o| Cart : has
    Customer ||--o{ Address : has
    Customer ||--o{ CustomerCoupon : receives
    Customer ||--o{ UserBehavior : generates
    Customer ||--o{ ProductView : views
    Customer ||--o{ SearchLog : searches
    Customer ||--o| Point : has
    Customer ||--o{ GiftCard : owns
    Customer ||--o{ ProductRecommendation : receives
    Customer ||--o{ UserTag : tagged
    Customer ||--o{ CampaignParticipation : participates
    
    %% 管理员相关
    Admin }o--|| Role : has
    Admin ||--o{ OperationLog : creates
    Admin ||--o{ InventoryLog : operates
    Admin ||--o{ StockAlertHistory : handles
    Admin ||--o{ StockTransfer : operates
    Admin ||--o{ StockAdjustment : operates
    Admin ||--o{ ImportTask : creates
    Admin ||--o{ ExportTask : creates
    Admin ||--o{ MediaLibrary : uploads
    
    %% 商品相关
    Category ||--o{ Product : contains
    Category ||--o{ Category : "parent-child"
    Product ||--o{ ProductSku : has
    Product ||--o{ OrderItem : "ordered in"
    Product ||--o{ CartItem : "added to"
    Product ||--o{ ProductView : viewed
    Product ||--o{ InventoryLog : logged
    Product ||--o{ StockAlertHistory : alerts
    Product ||--o{ StockTransfer : transferred
    Product ||--o{ StockAdjustment : adjusted
    Product ||--o{ ProductRecommendation : recommended
    
    %% 订单相关
    Order ||--o{ OrderItem : contains
    Order ||--|| Payment : has
    Order ||--o| Shipment : has
    Order ||--o{ AfterSale : has
    Order ||--o{ Invoice : invoiced
    Order ||--o{ RefundRecord : refunded
    Order }o--|| Address : "ships to"
    
    %% 物流相关
    Shipment }o--|| ExpressCompany : "shipped by"
    
    %% 营销相关
    Coupon ||--o{ CustomerCoupon : "issued as"
    Point ||--o{ PointTransaction : transactions
    GiftCard ||--o{ GiftCardTransaction : transactions
    MarketingCampaign ||--o{ CampaignParticipation : "participations in"
    
    %% 财务相关
    AccountBalance ||--o{ TransactionRecord : "transactions for"
    
    %% 售后相关
    AfterSale ||--o{ RefundRecord : "refunds for"
    
    %% 购物车相关
    Cart ||--o{ CartItem : contains
    
    %% 库存管理
    Warehouse ||--o{ WarehouseLocation : contains
    WarehouseLocation ||--o{ StockTransfer : "transfer from/to"
    
    %% 通知系统
    NotificationTemplate ||--o{ Notification : templates
    Notification ||--o{ NotificationLog : logs
    
    %% 内容管理
    ArticleCategory ||--o{ Article : categorizes
    
    %% 批量操作
    ImportTask ||--o{ ImportLog : logs
```

### 3.4 表统计总结

#### 3.4.1 按功能模块分类统计

| 功能模块 | 表数量 | 表名列表 |
|----------|--------|----------|
| **用户管理** | 3 | customers, admins, roles |
| **商品管理** | 3 | categories, products, product_skus |
| **订单管理** | 2 | orders, order_items |
| **支付管理** | 1 | payments |
| **物流管理** | 4 | addresses, express_companies, shipments, shipping_templates |
| **营销管理** | 4 | coupons, customer_coupons, discount_rules, home_configs |
| **售后管理** | 1 | after_sales |
| **购物车** | 2 | carts, cart_items |
| **系统管理** | 1 | operation_logs |
| **数据分析** | 5 | user_behaviors, product_views, search_logs, conversion_funnels, dashboard_stats |
| **财务管理** | 5 | invoices, settlements, account_balances, transaction_records, refund_records |
| **营销扩展** | 8 | points, member_levels, point_rules, point_transactions, gift_cards, gift_card_transactions, product_recommendations, user_tags, marketing_campaigns, campaign_participations |
| **库存管理** | 6 | inventory_logs, stock_alert_history, warehouse_locations, warehouses, stock_transfers, stock_adjustments |
| **通知系统** | 3 | notifications, notification_templates, notification_logs |
| **内容管理** | 5 | articles, article_categories, banners, custom_pages, media_library |
| **批量操作** | 3 | import_tasks, import_logs, export_tasks |

#### 3.4.2 总表数统计

- **基础核心表**: 19张
- **数据分析表**: 5张  
- **财务管理表**: 5张
- **营销扩展表**: 10张（包含营销活动相关）
- **库存管理表**: 6张
- **通知系统表**: 3张
- **内容管理表**: 5张
- **批量操作表**: 3张

**总计**: 56张表

#### 3.4.3 方案对比

| 方案 | 表数量 | 功能完整度 | 适用场景 |
|------|--------|------------|----------|
| **方案A（基础版）** | 19张 | 基础电商功能 | 小型商城、MVP版本 |
| **方案B（完整版）** | 56张 | 企业级完整功能 | 中大型商城、完整商业化 |

当前实现的是**方案B（完整版）**，包含了企业级电商系统所需的全部功能模块，支持：

✅ 完整的用户体系（内外部用户区分）  
✅ 全面的商品管理（SKU、库存、分类）  
✅ 完整的订单流程（下单、支付、发货、售后）  
✅ 丰富的营销功能（优惠券、积分、会员、活动）  
✅ 专业的库存管理（多仓库、调拨、预警）  
✅ 完善的财务管理（结算、发票、交易记录）  
✅ 强大的数据分析（用户行为、转化漏斗、实时大屏）  
✅ 灵活的内容管理（文章、页面、媒体库）  
✅ 高效的批量操作（导入导出、任务管理）  
✅ 智能的通知系统（多渠道、模板化）

### 3.5 核心表索引优化建议

基于电商系统的查询特点，以下是关键索引优化建议：

#### 3.5.1 高频查询索引

```sql
-- 商品查询优化
CREATE INDEX idx_products_category_status ON products(category_id, status);
CREATE INDEX idx_products_visibility_status ON products(visibility, status);

-- 订单查询优化  
CREATE INDEX idx_orders_customer_status ON orders(customer_id, status);
CREATE INDEX idx_orders_status_created ON orders(status, created_at);

-- 用户行为分析索引
CREATE INDEX idx_user_behaviors_customer_event_time ON user_behaviors(customer_id, event_type, created_at);
CREATE INDEX idx_product_views_product_time ON product_views(product_id, created_at);

-- 库存管理索引
CREATE INDEX idx_inventory_logs_product_type_time ON inventory_logs(product_id, type, created_at);
CREATE INDEX idx_stock_alerts_product_status ON stock_alert_history(product_id, status);

-- 财务管理索引
CREATE INDEX idx_transaction_records_type_time ON transaction_records(type, created_at);
CREATE INDEX idx_refund_records_order_status ON refund_records(order_id, status);
```

#### 3.5.2 复合索引策略

1. **订单相关**: `(customer_id, status, created_at)` - 支持用户订单列表查询
2. **商品相关**: `(category_id, status, visibility)` - 支持分类商品筛选
3. **营销相关**: `(customer_id, status, expired_at)` - 支持用户优惠券查询
4. **分析相关**: `(event_type, created_at, customer_id)` - 支持行为分析统计

这样的设计确保了系统在处理大量数据时仍能保持良好的查询性能。
