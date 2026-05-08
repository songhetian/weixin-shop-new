/**
 * UmiJS 运行时配置
 */

import type { RuntimeConfig } from '@umijs/max';
import { requestConfig } from './utils/request';
import { queryCurrentUser } from './services/user';
import type { CurrentUser } from './types';

/**
 * 全局初始化数据
 */
export async function getInitialState(): Promise<{
  currentUser?: CurrentUser;
  fetchUserInfo?: () => Promise<CurrentUser | undefined>;
}> {
  const fetchUserInfo = async () => {
    try {
      const user = await queryCurrentUser();
      return user;
    } catch (error) {
      console.error('获取用户信息失败:', error);
      return undefined;
    }
  };

  // 如果是登录页面，不执行
  if (window.location.pathname === '/user/login') {
    return {
      fetchUserInfo,
    };
  }

  // 获取当前用户信息
  const currentUser = await fetchUserInfo();

  return {
    currentUser,
    fetchUserInfo,
  };
}

/**
 * Layout 运行时配置
 */
export const layout: RuntimeConfig['layout'] = ({ initialState }) => {
  return {
    logo: 'https://img.alicdn.com/tfs/TB1YHEpwUT1gK0jSZFhXXaAtVXa-28-27.svg',
    menu: {
      locale: false,
    },
    rightContentRender: () => null,
    onPageChange: () => {
      const { location } = window;
      // 如果没有登录，重定向到 login
      if (!initialState?.currentUser && location.pathname !== '/user/login') {
        window.location.href = '/user/login';
      }
    },
    ...initialState?.settings,
  };
};

/**
 * Request 运行时配置
 */
export const request = requestConfig;
