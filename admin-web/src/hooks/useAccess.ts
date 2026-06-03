import { useModel } from 'umi';

export const useAccess = () => {
  const { initialState } = useModel('@@initialState');
  // 提取权限数组，默认值为空数组以防数据为空
  const permissions = (initialState?.currentUser?.role?.permissions as string[]) || [];

  return {
    // 基础检查：是否拥有特定权限码
    hasPermission: (code: string) => permissions.includes(code),
    
    // 复合检查：管理员通常拥有所有权限
    isAdmin: initialState?.currentUser?.type === 'admin',
    
    // 常用业务权限预判
    canAudit: permissions.includes('product:audit') || initialState?.currentUser?.type === 'admin',
    canConfigChat: permissions.includes('chat:config') || initialState?.currentUser?.type === 'admin',
  };
};
