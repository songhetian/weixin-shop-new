/**
 * 用户相关类型定义
 */

// 管理员信息
export interface Admin {
  id: string;
  email: string;
  name: string;
  roleId: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// 角色信息
export interface Role {
  id: string;
  name: string;
  description?: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
}

// 登录请求
export interface LoginRequest {
  email: string;
  password: string;
}

// 登录响应
export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  admin: Admin;
}

// 当前用户信息
export interface CurrentUser {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: Role;
  permissions: string[];
}

// 客户信息
export interface Customer {
  id: string;
  email?: string;
  phone: string;
  name?: string;
  avatar?: string;
  isInternal: boolean;
  wechatOpenId?: string;
  wechatUnionId?: string;
  createdAt: string;
  updatedAt: string;
}
