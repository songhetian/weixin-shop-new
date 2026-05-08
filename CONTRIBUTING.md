# 贡献指南

感谢您对微信小程序商城系统的关注！本文档将帮助您了解如何为项目做出贡献。

## 开发环境设置

### 前置要求

- Node.js >= 18.0.0
- npm >= 9.0.0
- Git
- Docker & Docker Compose（可选，用于容器化开发）

### 克隆仓库

```bash
git clone <repository-url>
cd wechat-mall-system
```

### 安装依赖

```bash
npm install
```

### 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 文件，配置必要的环境变量
```

### 启动开发服务

```bash
# 启动所有服务
npm run dev

# 或单独启动
npm run dev:server
npm run dev:admin
npm run dev:mini
```

## 代码规范

### 提交前检查

项目使用 Husky 和 lint-staged 在提交前自动检查代码：

- ESLint 检查代码质量
- Prettier 格式化代码
- TypeScript 类型检查

### 手动检查

```bash
# 代码检查
npm run lint

# 代码格式化
npm run format

# 格式检查
npm run format:check
```

### 编码规范

1. **TypeScript**: 所有代码必须使用 TypeScript 编写
2. **命名规范**:
   - 文件名: kebab-case (例如: `user-service.ts`)
   - 类名: PascalCase (例如: `UserService`)
   - 变量/函数: camelCase (例如: `getUserById`)
   - 常量: UPPER_SNAKE_CASE (例如: `MAX_RETRY_COUNT`)
3. **注释**: 复杂逻辑必须添加注释说明
4. **类型**: 避免使用 `any`，尽量使用明确的类型定义

## 提交规范

### Commit Message 格式

使用 Conventional Commits 规范：

```
<type>(<scope>): <subject>

<body>

<footer>
```

#### Type 类型

- `feat`: 新功能
- `fix`: 修复 Bug
- `docs`: 文档更新
- `style`: 代码格式调整（不影响功能）
- `refactor`: 代码重构
- `perf`: 性能优化
- `test`: 测试相关
- `chore`: 构建/工具链相关
- `ci`: CI/CD 相关

#### 示例

```bash
feat(server): 添加用户登录接口

- 实现 JWT 认证
- 添加登录参数校验
- 添加单元测试

Closes #123
```

## 分支管理

### 分支命名规范

- `main`: 主分支，保持稳定
- `develop`: 开发分支
- `feature/<feature-name>`: 功能分支
- `bugfix/<bug-name>`: Bug 修复分支
- `hotfix/<hotfix-name>`: 紧急修复分支

### 工作流程

1. 从 `develop` 分支创建功能分支
2. 在功能分支上开发
3. 提交代码并推送到远程
4. 创建 Pull Request 到 `develop` 分支
5. 代码审查通过后合并

## Pull Request 流程

1. **创建 PR**:
   - 标题简洁明了
   - 描述清楚改动内容和原因
   - 关联相关 Issue

2. **代码审查**:
   - 至少需要一位审查者批准
   - 解决所有审查意见
   - 确保 CI 检查通过

3. **合并**:
   - 使用 Squash and Merge
   - 删除已合并的分支

## 测试

### 运行测试

```bash
# 服务端测试
cd server
npm run test

# 测试覆盖率
npm run test:cov

# E2E 测试
npm run test:e2e
```

### 编写测试

- 所有新功能必须包含单元测试
- 关键业务逻辑需要集成测试
- 测试覆盖率应保持在 80% 以上

## 文档

### 更新文档

- 新功能需要更新相应的 README
- API 变更需要更新 Swagger 文档
- 重要改动需要更新项目文档

### 文档位置

- 项目文档: `README.md`
- 服务端文档: `server/README.md`
- 管理端文档: `admin-web/README.md`
- 小程序端文档: `miniprogram/README.md`

## 问题反馈

### 提交 Issue

1. 搜索是否已有相同问题
2. 使用 Issue 模板
3. 提供详细的复现步骤
4. 附上相关日志和截图

### Issue 标签

- `bug`: Bug 报告
- `feature`: 功能请求
- `documentation`: 文档相关
- `question`: 问题咨询
- `help wanted`: 需要帮助
- `good first issue`: 适合新手

## 发布流程

1. 更新版本号（遵循语义化版本）
2. 更新 CHANGELOG
3. 创建 Release Tag
4. 构建并发布

## 联系方式

- GitHub Issues: 问题反馈和讨论
- Pull Requests: 代码贡献

---

再次感谢您的贡献！
