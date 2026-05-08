/**
 * HTTP 请求工具
 * 基于 UmiJS request 配置请求拦截器和响应拦截器
 */

import { message } from 'antd';
import type { RequestOptions } from 'umi';

// Token 存储键
const TOKEN_KEY = 'admin_token';

/**
 * 获取 Token
 */
export const getToken = (): string | null => {
  return localStorage.getItem(TOKEN_KEY);
};

/**
 * 设置 Token
 */
export const setToken = (token: string): void => {
  localStorage.setItem(TOKEN_KEY, token);
};

/**
 * 清除 Token
 */
export const clearToken = (): void => {
  localStorage.removeItem(TOKEN_KEY);
};

/**
 * 请求拦截器
 */
const requestInterceptor = (url: string, options: any) => {
  const token = getToken();

  // 添加 Authorization 头
  const headers = {
    ...options.headers,
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  return {
    url,
    options: {
      ...options,
      headers,
    },
  };
};

/**
 * 响应拦截器
 */
const responseInterceptor = async (response: Response) => {
  const data = await response.clone().json();

  // 请求成功
  if (response.ok && data.code === 200) {
    return data;
  }

  // Token 失效，跳转登录页
  if (response.status === 401 || data.code === 401) {
    message.error('登录已过期，请重新登录');
    clearToken();
    window.location.href = '/user/login';
    throw new Error('Unauthorized');
  }

  // 权限不足
  if (response.status === 403 || data.code === 403) {
    message.error('权限不足，无法访问');
    throw new Error('Forbidden');
  }

  // 业务错误
  if (data.code !== 200) {
    message.error(data.message || '请求失败');
    throw new Error(data.message || 'Request failed');
  }

  // 其他错误
  message.error('请求失败，请稍后重试');
  throw new Error('Request failed');
};

/**
 * 错误处理
 */
const errorHandler = (error: any) => {
  const { response } = error;

  if (!response) {
    message.error('网络异常，请检查网络连接');
    return;
  }

  // 已在响应拦截器中处理
  if (response.status === 401 || response.status === 403) {
    return;
  }

  // 服务器错误
  if (response.status >= 500) {
    message.error('服务器错误，请稍后重试');
    return;
  }

  // 其他错误
  message.error('请求失败，请稍后重试');
};

/**
 * UmiJS Request 配置
 */
export const requestConfig: RequestOptions = {
  timeout: 30000,
  errorConfig: {
    errorHandler,
  },
  requestInterceptors: [requestInterceptor],
  responseInterceptors: [responseInterceptor],
};
