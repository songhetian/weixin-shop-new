# 需求文档 - 微信小程序商城系统

## 引言

本文档定义了微信小程序商城系统的功能需求，该系统为单商户电商平台，支持内部员工和外部用户的混合购物场景。系统采用三端分离架构：服务端（NestJS + Fastify + Prisma + MySQL）、管理端网页（Ant Design Pro + React）、小程序端（UniApp + NutUI），提供完整的商品管理、订单处理、支付、物流、营销和售后服务能力。

## 术语表

- **System**: 微信小程序商城系统（包含服务端、管理端、小程序端三个子系统）
- **Server**: 服务端（NestJS + Fastify + Prisma + MySQL）
- **Admin_Web**: 管理端网页（Ant Design Pro + React）
- **Miniprogram**: 小程序端（UniApp + NutUI）
- **Internal_User**: 内部员工用户（享有专属价格和优惠）
- **External_User**: 外部普通用户（通过微信小程序关注注册）
- **Admin**: 管理员（拥有全部后台权限）
- **Operator**: 运营人员（负责商品、营销、订单管理）
- **Finance**: 财务人员（负责订单对账、发票管理）
- **SKU**: 商品库存单位（Stock Keeping Unit）
- **Cart**: 购物车
- **Order**: 订单
- **Payment_Gateway**: 支付网关（微信支付）
- **Logistics_Provider**: 物流服务商（快递公司）
- **Coupon**: 优惠券
- **Discount_Rule**: 折扣规则（多件折扣、满减等）
- **After_Sale**: 售后服务
- **Refund**: 退款
- **Return**: 退货
- **Inventory**: 库存
- **Category**: 商品分类
- **Banner**: 轮播图
- **RBAC**: 基于角色的访问控制（Role-Based Access Control）

## 需求

### 需求 1: 用户身份体系

**用户故事:** 作为系统管理员，我希望系统能够区分内部员工和外部用户，以便为不同用户群体提供差异化的商品和价格。

#### 验收标准

1. THE Server SHALL 维护用户表，包含 is_internal 字段标识用户身份（1=内部员工，0=外部用户）
2. WHEN 用户通过企业微信绑定或手机号在白名单中注册时，THE Server SHALL 将该用户标记为内部员工（is_internal=1）
3. WHEN 用户通过微信小程序一键授权登录时，THE Server SHALL 将该用户标记为外部用户（is_internal=0）
4. THE Admin_Web SHALL 提供白名单管理功能，允许管理员批量导入/导出内部员工手机号
5. WHEN 用户登录时，THE Server SHALL 在 JWT Token 中包含用户身份信息
6. THE Miniprogram SHALL 根据用户身份展示对应的商品、价格和优惠信息
7. WHEN 未登录用户浏览商品时，THE Miniprogram SHALL 仅展示公开商品，并在下单或收藏时强制要求登录

### 需求 2: 商品管理系统

**用户故事:** 作为运营人员，我希望能够管理商品信息、SKU规格和库存，以便为用户提供准确的商品信息和库存状态。

#### 验收标准

1. THE Admin_Web SHALL 提供商品增删改查功能，包含商品标题、封面图、多图、简介、售价、划线价、分类、标签
2. THE Admin_Web SHALL 支持 SKU 规格配置，每个 SKU 可单独设置价格、库存和编码
3. THE Admin_Web SHALL 允许设置商品可见范围（全员可见、仅内部可见、仅外部可见）
4. THE Server SHALL 根据用户身份过滤商品列表，仅返回该用户可见的商品
5. THE Admin_Web SHALL 支持商品批量操作（批量上下架、批量改价、批量修改库存、批量删除、批量导出）
6. THE Admin_Web SHALL 提供商品分类管理，支持一级/二级分类，并支持拖拽排序
7. WHEN 商品库存低于预警值时，THE Server SHALL 发送库存预警通知给管理员
8. THE Miniprogram SHALL 展示商品列表和详情，支持按分类、价格、标签筛选和排序
9. THE Miniprogram SHALL 在商品详情页展示 SKU 规格选择器，并实时显示选中规格的价格和库存

### 需求 3: 库存管控系统

**用户故事:** 作为系统，我需要准确管控商品库存，以防止超卖和库存不一致问题。

#### 验收标准

1. WHEN 用户创建订单时，THE Server SHALL 锁定对应商品的库存数量
2. WHEN 用户支付成功时，THE Server SHALL 扣减已锁定的库存
3. WHEN 订单取消或支付超时时，THE Server SHALL 释放已锁定的库存
4. WHEN 售后退款完成时，THE Server SHALL 恢复对应商品的库存
5. THE Server SHALL 使用数据库事务确保库存操作的原子性
6. WHEN 库存不足时，THE Server SHALL 拒绝订单创建请求，并返回明确的错误信息
7. THE Admin_Web SHALL 记录所有库存变动日志（下单扣减、退款释放、手动修改）
8. THE Server SHALL 支持库存预警功能，当库存低于预警值时发送通知

### 需求 4: 购物车系统

**用户故事:** 作为小程序用户，我希望能够将商品加入购物车并批量结算，以便一次性购买多个商品。

#### 验收标准

1. THE Miniprogram SHALL 提供"加入购物车"功能，允许用户选择商品规格和数量
2. THE Server SHALL 为每个登录用户维护独立的购物车数据
3. THE Miniprogram SHALL 展示购物车商品列表，包含商品信息、规格、数量、单价和小计
4. THE Miniprogram SHALL 支持购物车商品的勾选/取消勾选、批量勾选、数量调整和删除操作
5. THE Miniprogram SHALL 实时计算选中商品的原价、折扣优惠、优惠券抵扣、运费和实付金额
6. WHEN 用户点击结算时，THE Miniprogram SHALL 跳转到订单确认页，并传递选中的商品信息
7. THE Server SHALL 使用 Redis 缓存购物车数据，提升访问速度
8. WHEN 商品库存不足或商品已下架时，THE Miniprogram SHALL 在购物车中标记该商品为不可购买状态

### 需求 5: 订单处理系统

**用户故事:** 作为小程序用户，我希望能够创建订单、支付订单并查看订单状态，以便完成购物流程。

#### 验收标准

1. THE Miniprogram SHALL 提供订单确认页，展示收货地址、商品清单、优惠信息、运费和实付金额
2. WHEN 用户提交订单时，THE Server SHALL 校验商品库存、用户权限和优惠规则
3. WHEN 订单创建成功时，THE Server SHALL 生成唯一订单编号，锁定库存，并返回订单信息
4. THE Miniprogram SHALL 提供订单列表页，支持按状态筛选（全部、待付款、待发货、运输中、待收货、已完成、售后）
5. THE Miniprogram SHALL 提供订单详情页，展示订单信息、商品清单、支付信息、物流信息和售后入口
6. THE Admin_Web SHALL 提供订单管理功能，支持查看、批量发货、批量导出和异常处理
7. WHEN 订单超时未支付时，THE Server SHALL 自动关闭订单并释放库存
8. THE Server SHALL 记录订单状态变更日志，包含操作人、操作时间和操作内容

### 需求 6: 支付系统

**用户故事:** 作为小程序用户，我希望能够通过微信支付完成订单支付，以便快速完成购物。

#### 验收标准

1. THE Server SHALL 对接微信 JSAPI 支付接口
2. WHEN 用户发起支付时，THE Server SHALL 生成支付参数并返回给小程序端
3. THE Miniprogram SHALL 调用微信支付 API 完成支付流程
4. WHEN 支付成功时，THE Server SHALL 接收微信支付回调，校验回调参数，更新订单状态并扣减库存
5. WHEN 支付失败时，THE Miniprogram SHALL 提示用户重试或取消订单
6. WHEN 支付超时时，THE Server SHALL 自动取消订单并释放库存
7. THE Server SHALL 记录所有支付记录，包含支付方式、支付金额、支付时间和支付状态
8. THE Miniprogram SHALL 在个人中心展示支付记录，允许用户查看支付详情

### 需求 7: 优惠计算系统

**用户故事:** 作为系统，我需要准确计算订单优惠金额，确保多种优惠规则正确叠加或互斥。

#### 验收标准

1. THE Server SHALL 支持以下优惠类型：无门槛券、满减券、品类券、单品券、折扣券、多件折扣、满减规则
2. WHEN 计算订单金额时，THE Server SHALL 按以下顺序应用优惠：商品原价 → 多件阶梯折扣 → 优惠券抵扣 → 运费计算 → 最终实付金额
3. THE Server SHALL 校验优惠券的有效期、使用条件（商品范围、用户身份）和每人限领规则
4. THE Server SHALL 校验折扣规则的有效期、参与商品范围和叠加设置
5. WHEN 优惠券与折扣规则不可叠加时，THE Server SHALL 自动选择优惠力度最大的规则
6. THE Miniprogram SHALL 在订单确认页展示优惠明细，包含优惠类型、优惠金额和最终实付金额
7. THE Server SHALL 确保优惠计算结果的精度，避免浮点数误差
8. WHEN 订单取消或退款时，THE Server SHALL 按规则退回优惠券（有效期内退回，过期作废）

### 需求 8: 营销管理系统

**用户故事:** 作为运营人员，我希望能够创建和管理优惠券、折扣规则和首页配置，以便开展营销活动。

#### 验收标准

1. THE Admin_Web SHALL 提供优惠券创建功能，支持设置类型、面额、有效期、发放总量、每人限领和使用条件
2. THE Admin_Web SHALL 支持批量发放优惠券，可按用户群体或手机号批量发放
3. THE Admin_Web SHALL 提供多件折扣/满减规则创建功能，支持设置活动名称、有效期、参与商品和优惠规则
4. THE Admin_Web SHALL 支持配置优惠规则是否与优惠券叠加使用
5. THE Admin_Web SHALL 提供首页配置功能，包含 Banner 管理、导航图标管理和推荐商品管理
6. THE Admin_Web SHALL 支持拖拽排序功能，调整 Banner、导航图标和推荐商品的展示顺序
7. THE Miniprogram SHALL 根据后台配置展示首页内容，包含 Banner 轮播、分类导航和推荐商品
8. THE Server SHALL 统计优惠券的领取量、使用量、过期量和核销率

### 需求 9: 物流管理系统

**用户故事:** 作为用户和管理员，我希望能够查询物流信息并管理收货地址，以便跟踪订单配送状态。

#### 验收标准

1. THE Miniprogram SHALL 提供地址管理功能，支持新增、编辑、删除和设置默认收货地址
2. THE Miniprogram SHALL 使用省市区三级联动选择器
3. THE Admin_Web SHALL 提供快递公司管理功能，支持新增、编辑、启用/停用和删除快递公司
4. THE Admin_Web SHALL 记录快递公司信息，包含名称、编码、联系电话和物流 API 对接参数
5. WHEN 管理员发货时，THE Admin_Web SHALL 允许选择快递公司并录入物流单号
6. THE Server SHALL 对接主流快递 API（中通、圆通、韵达、顺丰等），查询物流轨迹
7. THE Miniprogram SHALL 在订单详情页展示快递公司名称、物流单号和物流轨迹
8. WHEN 物流状态变更时，THE Server SHALL 发送小程序订阅消息通知用户
9. THE Admin_Web SHALL 提供运费模板管理功能，支持按地区、重量/件数设置运费和满额包邮条件

### 需求 10: 售后服务系统

**用户故事:** 作为小程序用户，我希望能够申请售后服务并跟踪售后进度，以便解决商品问题。

#### 验收标准

1. THE Miniprogram SHALL 提供售后申请功能，支持仅退款和退货退款两种类型
2. THE Miniprogram SHALL 允许用户选择售后原因、上传凭证图片、填写退款金额和说明
3. WHEN 用户申请退货时，THE Miniprogram SHALL 允许用户选择退货快递公司并填写退货单号
4. THE Admin_Web SHALL 提供售后审核功能，支持同意或拒绝售后申请
5. WHEN 管理员拒绝售后申请时，THE Admin_Web SHALL 要求填写拒绝理由
6. WHEN 管理员同意退货申请时，THE Admin_Web SHALL 允许查看用户填写的退货单号和快递公司
7. WHEN 管理员确认收到退货时，THE Server SHALL 触发退款流程
8. THE Server SHALL 对接微信退款 API，原路退回支付金额
9. THE Miniprogram SHALL 展示售后进度，包含审核状态、退货状态和退款状态
10. WHEN 售后状态变更时，THE Server SHALL 发送小程序订阅消息通知用户

### 需求 11: 权限控制系统

**用户故事:** 作为系统管理员，我希望能够管理后台用户的角色和权限，以便控制不同人员的操作范围。

#### 验收标准

1. THE Admin_Web SHALL 基于 Ant Design Pro 脚手架的 RBAC 权限模型
2. THE Admin_Web SHALL 提供角色管理功能，支持创建、编辑和删除角色
3. THE Admin_Web SHALL 允许为角色分配菜单权限和操作权限
4. THE Admin_Web SHALL 提供账号管理功能，支持新增、编辑、删除后台账号并分配角色
5. THE Server SHALL 在所有后台 API 接口中校验用户角色权限
6. WHEN 用户无权限访问接口时，THE Server SHALL 返回 403 状态码和明确的错误信息
7. THE Admin_Web SHALL 根据当前用户角色动态展示菜单和操作按钮
8. THE Server SHALL 记录所有后台用户的操作日志，包含操作人、操作时间、操作内容和 IP 地址

### 需求 12: 数据统计系统

**用户故事:** 作为管理员和财务人员，我希望能够查看销售数据和财务统计，以便分析业务情况。

#### 验收标准

1. THE Admin_Web SHALL 提供首页看板，展示今日/昨日/本月的销售额、订单量、用户量和商品销量
2. THE Admin_Web SHALL 展示销售额和订单量的近 7 天/30 天趋势图
3. THE Admin_Web SHALL 提供财务统计功能，支持按日/周/月/年统计销售额、订单量和退款金额
4. THE Admin_Web SHALL 统计优惠券的抵扣金额和使用次数
5. THE Admin_Web SHALL 提供对账功能，支持导出订单财务明细
6. THE Admin_Web SHALL 提供商品统计功能，展示热销商品、滞销商品和库存预警商品
7. THE Admin_Web SHALL 提供用户统计功能，展示新增用户、活跃用户、消费用户和内部/外部用户占比
8. THE Admin_Web SHALL 提供物流统计功能，按快递公司统计发货量和物流异常率

### 需求 13: 消息通知系统

**用户故事:** 作为小程序用户和管理员，我希望能够及时收到订单、物流和售后相关的通知，以便了解最新状态。

#### 验收标准

1. THE Miniprogram SHALL 使用微信订阅消息功能
2. WHEN 订单状态变更时，THE Server SHALL 发送订阅消息通知用户
3. WHEN 物流状态更新时，THE Server SHALL 发送订阅消息通知用户
4. WHEN 售后进度变更时，THE Server SHALL 发送订阅消息通知用户
5. WHEN 优惠券即将到期时，THE Server SHALL 发送订阅消息提醒用户
6. THE Admin_Web SHALL 提供系统通知功能，展示新订单提醒、售后申请提醒和库存预警
7. WHEN 有新订单或售后申请时，THE Server SHALL 实时推送通知到管理端
8. THE Admin_Web SHALL 允许管理员查看历史通知记录

### 需求 14: 数据安全与合规

**用户故事:** 作为系统，我需要保护用户隐私和数据安全，确保符合相关法律法规。

#### 验收标准

1. THE Server SHALL 使用 bcrypt 加密存储用户密码
2. THE Server SHALL 对敏感数据（手机号、身份证号）进行脱敏处理后返回给前端
3. THE Server SHALL 使用 JWT Token 进行用户身份认证
4. THE Server SHALL 设置 Token 过期时间，并支持 Token 刷新机制
5. THE Server SHALL 对所有 API 接口进行频率限制，防止恶意请求
6. THE Server SHALL 记录所有敏感操作日志，包含操作人、操作时间和操作内容
7. THE Server SHALL 使用 HTTPS 协议传输数据
8. THE Admin_Web SHALL 提供隐私协议和用户协议配置功能
9. THE Miniprogram SHALL 在用户首次登录时展示隐私协议，并要求用户同意

### 需求 15: 系统性能与可靠性

**用户故事:** 作为系统，我需要保证高性能和高可用性，以便为用户提供流畅的购物体验。

#### 验收标准

1. THE Server SHALL 使用 Redis 缓存高频访问数据（商品列表、分类、购物车）
2. THE Server SHALL 设置合理的缓存过期时间，避免缓存雪崩和缓存穿透
3. THE Server SHALL 使用数据库连接池管理数据库连接
4. THE Server SHALL 使用数据库索引优化查询性能
5. THE Server SHALL 对大批量数据操作（批量导入、批量更新）进行分页处理
6. THE Server SHALL 使用定时任务处理超时订单关闭、库存预警和活动到期下架
7. THE Server SHALL 记录详细的错误日志，便于问题排查
8. THE Server SHALL 使用全局异常过滤器统一处理异常，返回规范的错误信息
9. THE Admin_Web 和 Miniprogram SHALL 实现接口请求失败重试机制
10. THE Server SHALL 支持水平扩展，可部署多个实例实现负载均衡

### 需求 16: 数据解析和序列化系统

**用户故事:** 作为系统，我需要高性能的数据解析和序列化能力，以确保前后端数据交互的正确性、安全性和高性能。

#### 验收标准

1. THE Server SHALL 提供 JSON 解析器，用于解析前端请求的 JSON 数据
2. WHEN 接收到无效的 JSON 数据时，THE Server SHALL 返回描述性错误信息
3. THE Server SHALL 提供 JSON 序列化器，用于将响应数据格式化为 JSON
4. THE Server SHALL 提供 Pretty_Printer，用于格式化 JSON 响应数据（开发环境）
5. FOR ALL 有效的请求数据对象，解析后序列化再解析 SHALL 产生等价的对象（往返属性）
6. THE Server SHALL 使用 Zod 或 class-validator 进行请求参数校验
7. WHEN 参数校验失败时，THE Server SHALL 返回详细的校验错误信息
8. THE Server SHALL 为所有 API 接口配置 Fastify JSON Schema 序列化，以实现最佳性能
9. THE Server SHALL 为所有 API 接口定义明确的请求和响应 Schema
10. THE Server SHALL 使用 @nestjs/swagger 自动生成 JSON Schema，并应用到 Fastify 序列化
11. THE Server SHALL 确保序列化配置覆盖所有核心业务接口（商品、订单、支付、用户等）
12. THE Server SHALL 使用 Swagger 自动生成 API 文档，包含请求和响应示例

**性能要求:**
- 所有核心 API 接口必须配置 JSON Schema 序列化，以达到最佳性能
- 序列化配置应在开发阶段完成，确保上线时即具备高性能
- 通过 @nestjs/swagger 装饰器自动生成 Schema，避免手写复杂配置

## 补充说明

### 技术架构约束

1. 服务端必须使用 NestJS + Fastify + Prisma + MySQL 技术栈
2. 管理端必须使用 Ant Design Pro + React 技术栈
3. 小程序端必须使用 UniApp + NutUI 技术栈
4. 所有三端必须通过 Docker Compose 实现一键部署
5. 数据库必须使用 MySQL 8.0，并通过 Prisma 进行 ORM 操作

### UI 组件统一设计

1. 管理端使用 Ant Design 组件库，保持统一的视觉风格
2. 小程序端使用 NutUI 组件库，适配微信小程序规范
3. 所有表单、表格、弹窗等组件应遵循各自组件库的设计规范
4. 颜色、字体、间距等视觉元素应在全局配置中统一定义

### 数据一致性要求

1. 所有涉及库存变动的操作必须使用数据库事务
2. 所有涉及金额计算的操作必须使用 Decimal 类型，避免浮点数误差
3. 所有时间字段必须使用 UTC 时间存储，前端展示时转换为本地时间
4. 所有删除操作应使用软删除，保留数据记录

### 安全性要求

1. 所有密码必须使用 bcrypt 加密存储，不得明文存储
2. 所有敏感数据传输必须使用 HTTPS 协议
3. 所有 API 接口必须进行身份认证和权限校验
4. 所有用户输入必须进行参数校验和 SQL 注入防护
5. 所有文件上传必须进行类型和大小限制

---

**文档版本:** 1.0  
**创建日期:** 2025-01-01  
**最后更新:** 2025-01-01
