# 微信小程序商城 - 管理端网页

基于 Ant Design Pro + React 开发的管理端网页。

## 技术栈

- **框架**: React 18
- **脚手架**: Ant Design Pro
- **UI 组件库**: Ant Design 5.x
- **构建工具**: UmiJS 4.x
- **状态管理**: UmiJS 内置 Model
- **HTTP 请求**: UmiJS Request (基于 umi-request)
- **语言**: TypeScript 5.x

## 开发

```bash
# 安装依赖
npm install

# 启动开发服务器 (默认端口 8000)
npm run dev

# 代码检查
npm run lint

# 代码格式化
npm run prettier

# 类型检查
npm run tsc
```

## 构建

```bash
# 构建生产版本
npm run build

# 分析构建产物
npm run analyze

# 预览构建结果
npm run serve
```

## 功能模块

- **工作台**: 数据概览、快速入口
- **商品管理**: 商品 CRUD、SKU 配置、批量操作、分类管理
- **订单管理**: 订单查看、发货、导出
- **营销管理**: 优惠券、折扣规则、首页配置
- **用户管理**: 用户列表、内部员工白名单
- **物流管理**: 快递公司、运费模板
- **售后管理**: 售后审核、退款处理
- **系统管理**: 角色管理、账号管理、操作日志

## 目录结构

```
admin-web/
├── src/
│   ├── pages/         # 页面组件
│   │   ├── Dashboard/       # 工作台
│   │   ├── Products/        # 商品管理
│   │   ├── Orders/          # 订单管理
│   │   ├── Marketing/       # 营销管理
│   │   ├── Users/           # 用户管理
│   │   ├── Logistics/       # 物流管理
│   │   ├── AfterSales/      # 售后管理
│   │   ├── System/          # 系统管理
│   │   └── User/            # 登录页
│   ├── services/      # API 服务
│   │   ├── user.ts          # 用户相关 API
│   │   ├── product.ts       # 商品相关 API
│   │   └── order.ts         # 订单相关 API
│   ├── types/         # TypeScript 类型定义
│   │   ├── api.ts           # API 通用类型
│   │   ├── user.ts          # 用户类型
│   │   ├── product.ts       # 商品类型
│   │   └── order.ts         # 订单类型
│   ├── utils/         # 工具函数
│   │   └── request.ts       # HTTP 请求配置
│   ├── app.tsx        # 运行时配置
│   ├── access.ts      # 权限配置 (RBAC)
│   └── global.less    # 全局样式
├── .umirc.ts          # UmiJS 配置
├── tsconfig.json      # TypeScript 配置
├── .env               # 环境变量 (开发)
├── .env.production    # 环境变量 (生产)
├── package.json
└── README.md
```

## 配置说明

### 路由配置

路由配置在 `.umirc.ts` 中，采用约定式路由 + 配置式路由结合的方式。

### HTTP 请求配置

HTTP 请求配置在 `src/utils/request.ts` 中，包含：
- 请求拦截器：自动添加 Authorization Token
- 响应拦截器：统一处理响应数据和错误
- 错误处理：统一的错误提示和跳转

### 权限控制

权限控制基于 RBAC 模型，配置在 `src/access.ts` 中：
- 支持菜单权限控制
- 支持按钮级别的权限控制
- 支持路由级别的权限控制

### API 代理

开发环境下，API 请求会通过代理转发到后端服务：
- 代理配置：`.umirc.ts` 中的 `proxy` 配置
- 默认代理：`/api` -> `http://localhost:9000`

## 环境变量

### 开发环境 (.env)
```
API_BASE_URL=http://localhost:9000
PORT=8000
APP_TITLE=微信小程序商城管理系统
```

### 生产环境 (.env.production)
```
API_BASE_URL=https://api.example.com
APP_TITLE=微信小程序商城管理系统
```

## 注意事项

1. **服务端依赖**: 确保服务端 API 已启动 (默认端口 9000)
2. **Node.js 版本**: 确保 Node.js 版本 >= 18.0.0
3. **环境变量**: 根据实际情况修改 `.env` 和 `.env.production` 中的配置
4. **首次运行**: 首次运行需要执行 `npm install` 安装依赖
5. **登录凭证**: 默认登录页面路径为 `/user/login`

## 开发指南

### 添加新页面

1. 在 `src/pages/` 下创建页面组件
2. 在 `.umirc.ts` 的 `routes` 中添加路由配置
3. 如需权限控制，在 `src/access.ts` 中添加权限判断

### 添加新 API

1. 在 `src/types/` 中定义类型
2. 在 `src/services/` 中添加 API 方法
3. 在页面组件中调用 API

### 权限控制示例

```tsx
import { useAccess } from '@umijs/max';

export default function ProductList() {
  const access = useAccess();

  return (
    <div>
      {access.canCreateProduct && (
        <Button>创建商品</Button>
      )}
    </div>
  );
}
```

## 部署

### Docker 部署

项目已配置 Dockerfile 和 nginx.conf，可通过 Docker 部署：

```bash
# 构建镜像
docker build -t admin-web .

# 运行容器
docker run -p 80:80 admin-web
```

### 静态文件部署

```bash
# 构建生产版本
npm run build

# 将 dist 目录部署到静态文件服务器
```

## 技术支持

如有问题，请联系开发团队。
