# 微信小程序商城系统 - 小程序端

基于 UniApp + Vue3 + NutUI + TypeScript 开发的微信小程序商城前端。

## ✨ 技术栈

- **框架**: UniApp 3.x
- **UI 库**: NutUI 4.x
- **语言**: TypeScript 5.x
- **状态管理**: Pinia 2.x
- **构建工具**: Vite 4.x
- **代码规范**: ESLint + Prettier

## 📁 项目结构

```
miniprogram/
├── src/
│   ├── api/              # API 接口
│   │   ├── auth.ts       # 认证相关
│   │   ├── product.ts    # 商品相关
│   │   ├── cart.ts       # 购物车相关
│   │   ├── order.ts      # 订单相关
│   │   └── index.ts      # API 入口
│   ├── components/       # 公共组件
│   ├── pages/            # 页面
│   │   ├── index/        # 首页
│   │   ├── category/     # 分类页
│   │   ├── cart/         # 购物车页
│   │   └── user/         # 个人中心页
│   ├── static/           # 静态资源
│   ├── store/            # 状态管理
│   │   ├── user.ts       # 用户状态
│   │   ├── cart.ts       # 购物车状态
│   │   └── index.ts      # Store 入口
│   ├── types/            # TypeScript 类型定义
│   │   └── index.ts      # 通用类型
│   ├── utils/            # 工具函数
│   │   ├── request.ts    # HTTP 请求封装
│   │   ├── storage.ts    # 本地存储封装
│   │   └── index.ts      # 工具函数集合
│   ├── App.vue           # 应用入口
│   ├── main.ts           # 主入口文件
│   ├── manifest.json     # 应用配置
│   └── pages.json        # 页面配置
├── .editorconfig         # 编辑器配置
├── .env                  # 开发环境变量
├── .env.production       # 生产环境变量
├── .eslintrc.js          # ESLint 配置
├── .gitignore            # Git 忽略文件
├── .prettierrc.js        # Prettier 配置
├── .prettierignore       # Prettier 忽略文件
├── package.json          # 项目依赖
├── tsconfig.json         # TypeScript 配置
├── vite.config.ts        # Vite 配置
└── README.md             # 项目说明
```

## 🚀 核心功能

### 1. HTTP 请求封装 (`utils/request.ts`)

- ✅ 基于 `uni.request` 封装
- ✅ 支持请求/响应拦截器
- ✅ 自动添加 Token 认证
- ✅ 统一错误处理
- ✅ 支持 Loading 提示
- ✅ 支持请求超时配置

**使用示例**:

```typescript
import request from '@/utils/request';

// GET 请求
const data = await request.get('/api/products', { page: 1 });

// POST 请求
const result = await request.post('/api/orders', { productId: '123' });

// 带 Loading 的请求
const result = await request.post('/api/login', data, {
  showLoading: true,
  loadingText: '登录中...',
});
```

### 2. 状态管理 (Pinia)

#### 用户状态 (`store/user.ts`)

```typescript
import { useUserStore } from '@/store';

const userStore = useUserStore();

// 登录
userStore.login(token, userInfo);

// 登出
userStore.logout();

// 获取用户信息
console.log(userStore.userInfo);

// 判断是否登录
console.log(userStore.isLoggedIn);

// 判断是否内部员工
console.log(userStore.isInternal);
```

#### 购物车状态 (`store/cart.ts`)

```typescript
import { useCartStore } from '@/store';

const cartStore = useCartStore();

// 添加商品
cartStore.addItem(cartItem);

// 更新数量
cartStore.updateQuantity(itemId, quantity);

// 移除商品
cartStore.removeItem(itemId);

// 获取购物车总数
console.log(cartStore.totalCount);

// 获取购物车总价
console.log(cartStore.totalPrice);
```

### 3. 本地存储封装 (`utils/storage.ts`)

```typescript
import { setStorage, getStorage, removeStorage } from '@/utils/storage';

// 存储数据
setStorage('key', { name: 'value' });

// 获取数据
const data = getStorage('key', defaultValue);

// 移除数据
removeStorage('key');
```

### 4. 工具函数 (`utils/index.ts`)

```typescript
import {
  formatPrice,
  formatDate,
  debounce,
  throttle,
  showSuccess,
  showError,
  showConfirm,
} from '@/utils';

// 格式化价格
formatPrice(99.99); // "99.99"

// 格式化日期
formatDate(new Date()); // "2025-01-01 12:00:00"

// 防抖
const debouncedFn = debounce(() => console.log('debounced'), 300);

// 节流
const throttledFn = throttle(() => console.log('throttled'), 300);

// 显示成功提示
showSuccess('操作成功');

// 显示错误提示
showError('操作失败');

// 确认对话框
const confirmed = await showConfirm('确定要删除吗？');
```

## 📦 开发指南

### 安装依赖

```bash
cd miniprogram
npm install
```

### 开发模式

```bash
# 微信小程序
npm run dev:mp-weixin

# H5
npm run dev:h5
```

### 生产构建

```bash
# 微信小程序
npm run build:mp-weixin

# H5
npm run build:h5
```

### 代码检查

```bash
# ESLint 检查
npm run lint

# ESLint 自动修复
npm run lint:fix

# Prettier 格式化
npm run format

# TypeScript 类型检查
npm run type-check
```

## ⚙️ 环境配置

### 开发环境 (`.env`)

```env
VITE_APP_TITLE=微信小程序商城
VITE_API_BASE_URL=http://localhost:3000
VITE_APP_ENV=development
```

### 生产环境 (`.env.production`)

```env
VITE_APP_TITLE=微信小程序商城
VITE_API_BASE_URL=https://api.example.com
VITE_APP_ENV=production
```

## 📱 微信小程序配置

### 1. 配置 AppID

在 `src/manifest.json` 中配置小程序 AppID:

```json
{
  "mp-weixin": {
    "appid": "your-appid-here"
  }
}
```

### 2. 配置服务器域名

在微信公众平台配置以下域名:

- **request 合法域名**: `https://api.example.com`
- **uploadFile 合法域名**: `https://api.example.com`
- **downloadFile 合法域名**: `https://api.example.com`

### 3. 开发工具导入

1. 打开微信开发者工具
2. 导入项目，选择 `miniprogram/dist/dev/mp-weixin` 目录
3. 填写 AppID
4. 开始开发

## 🔌 API 接口说明

所有 API 接口统一返回格式:

```typescript
{
  code: number;      // 状态码：200 成功，其他失败
  message: string;   // 提示信息
  data: any;         // 响应数据
}
```

### 认证相关 (`api/auth.ts`)

- `wechatLogin()` - 微信一键登录
- `phoneLogin()` - 手机号登录
- `sendSmsCode()` - 发送验证码
- `getUserInfo()` - 获取用户信息
- `updateUserInfo()` - 更新用户信息
- `logout()` - 退出登录

### 商品相关 (`api/product.ts`)

- `getProductList()` - 获取商品列表
- `getProductDetail()` - 获取商品详情
- `getProductSkus()` - 获取商品 SKU
- `searchProducts()` - 搜索商品
- `getRecommendProducts()` - 获取推荐商品
- `getHotProducts()` - 获取热销商品

### 购物车相关 (`api/cart.ts`)

- `getCartList()` - 获取购物车列表
- `addToCart()` - 添加商品到购物车
- `updateCartItem()` - 更新购物车商品
- `removeCartItem()` - 删除购物车商品
- `clearCart()` - 清空购物车

### 订单相关 (`api/order.ts`)

- `createOrder()` - 创建订单
- `getOrderList()` - 获取订单列表
- `getOrderDetail()` - 获取订单详情
- `cancelOrder()` - 取消订单
- `confirmOrder()` - 确认收货
- `deleteOrder()` - 删除订单

## 📝 代码规范

### TypeScript

- 所有文件使用 TypeScript 编写
- 严格模式开启
- 禁止使用 `any` 类型（除非必要）
- 所有函数必须有明确的返回类型

### Vue 组件

- 使用 `<script setup>` 语法
- 组件名使用 PascalCase
- Props 必须定义类型
- Emits 必须显式声明

### 命名规范

- 文件名: kebab-case (如: `user-info.vue`)
- 组件名: PascalCase (如: `UserInfo`)
- 变量/函数: camelCase (如: `getUserInfo`)
- 常量: UPPER_SNAKE_CASE (如: `API_BASE_URL`)

## ⚠️ 注意事项

1. **Token 管理**: Token 存储在本地，请求时自动添加到 Header
2. **错误处理**: 所有 API 错误会自动显示 Toast 提示
3. **登录状态**: 401 错误会自动跳转到登录页
4. **缓存策略**: 购物车数据同时存储在 Pinia 和本地存储
5. **类型安全**: 所有 API 响应都有完整的 TypeScript 类型定义

## 📚 相关文档

- [UniApp 官方文档](https://uniapp.dcloud.net.cn/)
- [NutUI 组件库](https://nutui.jd.com/)
- [Pinia 状态管理](https://pinia.vuejs.org/)
- [TypeScript 文档](https://www.typescriptlang.org/)
- [Vite 构建工具](https://vitejs.dev/)

## 📄 License

MIT
