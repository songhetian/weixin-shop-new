/**
 * HTTP 请求工具
 * 基于 UmiJS request 配置请求拦截器和响应拦截器
 */

import { msg } from './antd';
import { history } from '@umijs/max';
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
const requestInterceptor = (config: any) => {
  const token = getToken();

  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }

  return config;
};

/**
 * 响应拦截器
 */
const responseInterceptor = (response: any) => {
  const { data } = response;

  // 业务错误处理
  // 后端返回格式为 { success: boolean, data: any, errorMessage?: string }
  if (data && data.success === false) {
    const { errorMessage } = data;
    msg.error(errorMessage || '请求失败');
    throw new Error(errorMessage || 'Request failed');
  }

  return response;
};

/**
 * 错误处理
 */
const errorHandler = (error: any) => {
  const { response } = error;

  if (!response) {
    msg.error('网络异常，请检查网络连接');
    throw error;
  }

  const { status, data } = response;

  // Token 失效，跳转登录页
  if (status === 401) {
    msg.error('登录已过期，请重新登录');
    clearToken();
    if (window.location.pathname !== '/user/login') {
      history.push('/user/login');
    }
    throw error;
  }

  // 权限不足
  if (status === 403) {
    msg.error('权限不足，无法访问');
    throw error;
  }

  // 服务器错误
  if (status >= 500) {
    msg.error('服务器错误，请稍后重试');
  } else {
    // 其他 HTTP 错误
    msg.error(data?.errorMessage || data?.message || '请求失败，请稍后重试');
  }

  throw error;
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
