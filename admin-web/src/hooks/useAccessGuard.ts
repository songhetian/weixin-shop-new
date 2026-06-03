import { useModel, history } from 'umi';
import { useEffect } from 'react';
import { message } from 'antd';

/**
 * 权限拦截 Hook
 * 如果用户不是管理员，则重定向到客服聊天页或首页
 */
export const useAccessGuard = () => {
  const { initialState } = useModel('@@initialState');
  const user = initialState?.currentUser;

  useEffect(() => {
    // 假设 'admin' 是管理员角色
    if (user && user.type !== 'admin') {
      message.error('抱歉，您没有访问此功能的权限');
      // 如果是普通客服，重定向到客服聊天页
      history.push('/system/chat');
    }
  }, [user]);

  return { isAdmin: user?.type === 'admin' };
};
