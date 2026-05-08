/**
 * 用户相关 API 服务
 */

import { request } from 'umi';
import type {
  LoginRequest,
  LoginResponse,
  CurrentUser,
  Admin,
  Role,
  ApiResponse,
  PaginatedData,
} from '@/types';

/**
 * 管理员登录
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  return request<ApiResponse<LoginResponse>>('/api/admin/auth/login', {
    method: 'POST',
    data,
  }).then((res: any) => res.data);
}

/**
 * 获取当前用户信息
 */
export async function queryCurrentUser(): Promise<CurrentUser> {
  return request<ApiResponse<CurrentUser>>('/api/admin/auth/current', {
    method: 'GET',
  }).then((res: any) => res.data);
}

/**
 * 退出登录
 */
export async function logout(): Promise<void> {
  return request<ApiResponse<void>>('/api/admin/auth/logout', {
    method: 'POST',
  }).then((res: any) => res.data);
}

/**
 * 查询管理员列表
 */
export async function queryAdmins(params: {
  page?: number;
  pageSize?: number;
  keyword?: string;
}): Promise<PaginatedData<Admin>> {
  return request<ApiResponse<PaginatedData<Admin>>>('/api/admin/accounts', {
    method: 'GET',
    params,
  }).then((res: any) => res.data);
}

/**
 * 创建管理员
 */
export async function createAdmin(
  data: Partial<Admin>,
): Promise<Admin> {
  return request<ApiResponse<Admin>>('/api/admin/accounts', {
    method: 'POST',
    data,
  }).then((res: any) => res.data);
}

/**
 * 更新管理员
 */
export async function updateAdmin(
  id: string,
  data: Partial<Admin>,
): Promise<Admin> {
  return request<ApiResponse<Admin>>(`/api/admin/accounts/${id}`, {
    method: 'PATCH',
    data,
  }).then((res: any) => res.data);
}

/**
 * 删除管理员
 */
export async function deleteAdmin(id: string): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/accounts/${id}`, {
    method: 'DELETE',
  }).then((res: any) => res.data);
}

/**
 * 查询角色列表
 */
export async function queryRoles(): Promise<Role[]> {
  return request<ApiResponse<Role[]>>('/api/admin/roles', {
    method: 'GET',
  }).then((res: any) => res.data);
}

/**
 * 创建角色
 */
export async function createRole(data: Partial<Role>): Promise<Role> {
  return request<ApiResponse<Role>>('/api/admin/roles', {
    method: 'POST',
    data,
  }).then((res: any) => res.data);
}

/**
 * 更新角色
 */
export async function updateRole(
  id: string,
  data: Partial<Role>,
): Promise<Role> {
  return request<ApiResponse<Role>>(`/api/admin/roles/${id}`, {
    method: 'PATCH',
    data,
  }).then((res: any) => res.data);
}

/**
 * 删除角色
 */
export async function deleteRole(id: string): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/roles/${id}`, {
    method: 'DELETE',
  }).then((res: any) => res.data);
}
