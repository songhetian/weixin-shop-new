/**
 * 管理端权限与路由配置概览
 * 
 * 现有结构: 基于 Ant Design Pro (UmiJS)
 * 1. 路由配置: admin-web/config/routes.ts
 * 2. 权限校验: admin-web/src/access.ts (通过 initialState 获取用户信息进行权限过滤)
 * 3. 布局: admin-web/src/app.tsx (配置全局 layout)
 */

export const AuthPolicy = {
  // 当前已实现基于角色的路由保护
  // 需在 access.ts 中添加具体的权限逻辑验证
};
