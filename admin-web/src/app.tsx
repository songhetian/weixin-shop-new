/**
 * UmiJS 运行时配置
 */

import type { RuntimeConfig } from '@umijs/max';
import { App } from 'antd';
import { history } from '@umijs/max';
import { requestConfig } from './utils/request';
import { queryCurrentUser } from './services/user';
import type { CurrentUser } from './types';
import { antdUtils } from './utils/antd';

/**
 * Antd 静态配置组件
 * 用于在非 React 组件中使用 antd 的消息提示
 */
const AntdStaticConfig = () => {
  const { message, notification, modal } = App.useApp();
  antdUtils.setMessage(message);
  antdUtils.setNotification(notification);
  antdUtils.setModal(modal);
  return null;
};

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
    childrenRender: (children) => (
      <>
        <AntdStaticConfig />
        {children}
      </>
    ),
    rightContentRender: () => null,
    onPageChange: () => {
      // 使用从 @umijs/max 导入的全局 history 实例
      const { location } = history;
      // 如果没有登录，且不在登录页，重定向到 login
      if (!initialState?.currentUser && location.pathname !== '/user/login') {
        history.push('/user/login');
      }
    },
    ...initialState?.settings,
  };
};

/**
 * Request 运行时配置
 */
export const request = requestConfig;
