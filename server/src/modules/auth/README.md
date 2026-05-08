# JWT 认证系统

完整的 JWT 认证和权限控制系统，支持管理员和用户两种角色。

## 功能特性

- ✅ JWT Token 生成和验证
- ✅ Access Token 和 Refresh Token 机制
- ✅ 管理员认证守卫（AdminAuthGuard）
- ✅ 用户认证守卫（CustomerAuthGuard）
- ✅ 基于 RBAC 的权限控制（RolesGuard）
- ✅ 密码加密（bcrypt）
- ✅ Token 自动刷新
- ✅ 公开路由支持

## 目录结构

```
auth/
├── strategies/
│   └── jwt.strategy.ts          # JWT 认证策略
├── guards/
│   ├── jwt-auth.guard.ts        # JWT 认证守卫
│   ├── admin-auth.guard.ts      # 管理员认证守卫
│   ├── customer-auth.guard.ts   # 用户认证守卫
│   └── roles.guard.ts           # 角色权限守卫
├── decorators/
│   ├── public.decorator.ts      # 公开路由装饰器
│   ├── permissions.decorator.ts # 权限装饰器
│   └── current-user.decorator.ts# 当前用户装饰器
├── auth.service.ts              # 认证服务
├── auth.module.ts               # 认证模块
└── README.md                    # 本文档
```

## 环境配置

在 `.env` 文件中配置以下变量：

```env
# JWT 配置
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_ACCESS_TOKEN_EXPIRY=1h
JWT_REFRESH_TOKEN_EXPIRY=7d

# 密码加密配置
BCRYPT_SALT_ROUNDS=10
```

## 使用指南

### 1. 全局 JWT 认证

系统已在 `app.module.ts` 中全局启用 JWT 认证守卫，所有路由默认需要认证。

```typescript
// app.module.ts
providers: [
  {
    provide: APP_GUARD,
    useClass: JwtAuthGuard,
  },
]
```

### 2. 公开路由

使用 `@Public()` 装饰器标记不需要认证的路由：

```typescript
import { Controller, Get } from '@nestjs/common';
import { Public } from './modules/auth/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  @Post('login')
  @Public()
  async login(@Body() loginDto: LoginDto) {
    // 登录逻辑
  }
}
```

### 3. 管理员专用路由

使用 `@UseGuards(AdminAuthGuard)` 确保只有管理员可以访问：

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from './modules/auth/guards/admin-auth.guard';

@Controller('admin')
@UseGuards(AdminAuthGuard)
export class AdminController {
  @Get('dashboard')
  getDashboard() {
    // 只有管理员可以访问
  }
}
```

### 4. 用户专用路由

使用 `@UseGuards(CustomerAuthGuard)` 确保只有小程序用户可以访问：

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { CustomerAuthGuard } from './modules/auth/guards/customer-auth.guard';

@Controller('store')
@UseGuards(CustomerAuthGuard)
export class StoreController {
  @Get('profile')
  getProfile() {
    // 只有用户可以访问
  }
}
```

### 5. 权限控制

使用 `@Permissions()` 装饰器和 `RolesGuard` 实现细粒度权限控制：

```typescript
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from './modules/auth/guards/admin-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard';
import { Permissions } from './modules/auth/decorators/permissions.decorator';

@Controller('admin/products')
@UseGuards(AdminAuthGuard, RolesGuard)
export class ProductController {
  @Get()
  @Permissions('product:read')
  findAll() {
    // 需要 product:read 权限
  }

  @Post()
  @Permissions('product:create')
  create() {
    // 需要 product:create 权限
  }

  @Delete(':id')
  @Permissions('product:delete')
  remove() {
    // 需要 product:delete 权限
  }
}
```

### 6. 获取当前用户

使用 `@CurrentUser()` 装饰器获取当前登录用户信息：

```typescript
import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from './modules/auth/decorators/current-user.decorator';

@Controller('profile')
export class ProfileController {
  @Get()
  getProfile(@CurrentUser() user: any) {
    console.log('当前用户:', user);
    return user;
  }

  @Get('id')
  getUserId(@CurrentUser('userId') userId: string) {
    console.log('用户 ID:', userId);
    return { userId };
  }
}
```

## AuthService API

### generateTokens()

生成 Access Token 和 Refresh Token：

```typescript
const tokens = await this.authService.generateTokens(
  userId,
  'admin', // 或 'customer'
  {
    email: 'admin@example.com',
    roleId: 'role-id',
  }
);

// 返回:
// {
//   accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
//   refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
//   expiresIn: 3600
// }
```

### verifyToken()

验证 Token 是否有效：

```typescript
try {
  const payload = await this.authService.verifyToken(token);
  console.log('Token 有效:', payload);
} catch (error) {
  console.error('Token 无效或已过期');
}
```

### refreshToken()

刷新 Token：

```typescript
try {
  const newTokens = await this.authService.refreshToken(refreshToken);
  console.log('新 Token:', newTokens);
} catch (error) {
  console.error('刷新失败');
}
```

### hashPassword()

加密密码：

```typescript
const hashedPassword = await this.authService.hashPassword('password123');
```

### validatePassword()

验证密码：

```typescript
const isValid = await this.authService.validatePassword(
  'password123',
  hashedPassword
);
```

### validateAdmin()

验证管理员登录：

```typescript
try {
  const admin = await this.authService.validateAdmin(
    'admin@example.com',
    'password123'
  );
  console.log('登录成功:', admin);
} catch (error) {
  console.error('登录失败:', error.message);
}
```

### checkPermissions()

检查用户权限：

```typescript
const hasPermission = await this.authService.checkPermissions(
  userId,
  ['product:read', 'product:create']
);
```

## JWT Payload 结构

```typescript
interface JwtPayload {
  sub: string;                    // 用户 ID
  type: 'admin' | 'customer';     // 用户类型
  email?: string;                 // 邮箱（管理员）
  phone?: string;                 // 手机号（用户）
  isInternal?: boolean;           // 是否内部员工（用户）
  roleId?: string;                // 角色 ID（管理员）
  iat?: number;                   // 签发时间
  exp?: number;                   // 过期时间
}
```

## 用户对象结构

经过 JWT 策略验证后，`request.user` 包含以下信息：

### 管理员用户

```typescript
{
  userId: string;
  type: 'admin';
  email: string;
  name: string;
  roleId: string;
  role: {
    id: string;
    name: string;
    permissions: string[];
  };
}
```

### 小程序用户

```typescript
{
  userId: string;
  type: 'customer';
  phone: string;
  name: string;
  isInternal: boolean;
}
```

## 完整示例

### 管理员登录

```typescript
import { Controller, Post, Body } from '@nestjs/common';
import { Public } from './modules/auth/decorators/public.decorator';
import { AuthService } from './modules/auth/auth.service';

@Controller('admin/auth')
export class AdminAuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  @Public()
  async login(@Body() loginDto: { email: string; password: string }) {
    // 验证管理员
    const admin = await this.authService.validateAdmin(
      loginDto.email,
      loginDto.password
    );

    // 生成 Token
    const tokens = await this.authService.generateTokens(
      admin.id,
      'admin',
      {
        email: admin.email,
        roleId: admin.roleId,
      }
    );

    return {
      ...tokens,
      user: {
        id: admin.id,
        email: admin.email,
        name: admin.name,
        role: admin.role,
      },
    };
  }

  @Post('refresh')
  @Public()
  async refresh(@Body() body: { refreshToken: string }) {
    return this.authService.refreshToken(body.refreshToken);
  }
}
```

### 受保护的管理员路由

```typescript
import { Controller, Get, Post, UseGuards } from '@nestjs/common';
import { AdminAuthGuard } from './modules/auth/guards/admin-auth.guard';
import { RolesGuard } from './modules/auth/guards/roles.guard';
import { Permissions } from './modules/auth/decorators/permissions.decorator';
import { CurrentUser } from './modules/auth/decorators/current-user.decorator';

@Controller('admin/products')
@UseGuards(AdminAuthGuard, RolesGuard)
export class AdminProductController {
  @Get()
  @Permissions('product:read')
  findAll(@CurrentUser() admin: any) {
    console.log('当前管理员:', admin);
    return { message: '商品列表' };
  }

  @Post()
  @Permissions('product:create')
  create(@CurrentUser('userId') adminId: string) {
    console.log('管理员 ID:', adminId);
    return { message: '创建商品' };
  }
}
```

## 安全建议

1. **JWT_SECRET**: 生产环境必须使用强随机字符串
2. **Token 过期时间**: Access Token 建议 15 分钟到 1 小时，Refresh Token 建议 7-30 天
3. **密码加密**: BCRYPT_SALT_ROUNDS 建议 10-12
4. **HTTPS**: 生产环境必须使用 HTTPS
5. **Token 存储**: 前端应将 Token 存储在 HttpOnly Cookie 或安全的本地存储中
6. **刷新机制**: 实现 Token 自动刷新机制，提升用户体验
7. **登出**: 考虑实现 Token 黑名单机制（使用 Redis）

## 测试

```bash
# 运行单元测试
npm run test

# 运行 E2E 测试
npm run test:e2e

# 测试覆盖率
npm run test:cov
```

## 故障排查

### Token 验证失败

1. 检查 JWT_SECRET 是否配置正确
2. 检查 Token 是否已过期
3. 检查 Token 格式是否正确（Bearer token）
4. 检查用户是否仍然存在且有效

### 权限检查失败

1. 检查用户角色是否正确
2. 检查角色权限配置是否正确
3. 检查权限字符串是否匹配

### 守卫不生效

1. 检查守卫是否正确注册
2. 检查装饰器顺序（@UseGuards 应在 @Permissions 之前）
3. 检查是否使用了 @Public() 装饰器

## 相关文档

- [NestJS Authentication](https://docs.nestjs.com/security/authentication)
- [NestJS Authorization](https://docs.nestjs.com/security/authorization)
- [Passport JWT](http://www.passportjs.org/packages/passport-jwt/)
- [bcrypt](https://github.com/kelektiv/node.bcrypt.js)
