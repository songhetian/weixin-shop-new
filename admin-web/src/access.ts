/**
 * 权限控制配置
 * 基于 RBAC 模型
 */

import type { CurrentUser } from './types';

export default (initialState: { currentUser?: CurrentUser }) => {
  const { currentUser } = initialState || {};

  return {
    // 是否已登录
    canLogin: !!currentUser,

    // 检查是否有指定权限
    hasPermission: (permission: string) => {
      if (!currentUser || !currentUser.permissions) {
        return false;
      }
      return currentUser.permissions.includes(permission);
    },

    // 检查是否有任意一个权限
    hasAnyPermission: (permissions: string[]) => {
      if (!currentUser || !currentUser.permissions) {
        return false;
      }
      return permissions.some((permission) =>
        currentUser.permissions.includes(permission),
      );
    },

    // 检查是否有所有权限
    hasAllPermissions: (permissions: string[]) => {
      if (!currentUser || !currentUser.permissions) {
        return false;
      }
      return permissions.every((permission) =>
        currentUser.permissions.includes(permission),
      );
    },

    // 商品管理权限
    canViewProducts: () => {
      return currentUser?.permissions?.includes('product:view') ?? false;
    },
    canCreateProduct: () => {
      return currentUser?.permissions?.includes('product:create') ?? false;
    },
    canUpdateProduct: () => {
      return currentUser?.permissions?.includes('product:update') ?? false;
    },
    canDeleteProduct: () => {
      return currentUser?.permissions?.includes('product:delete') ?? false;
    },

    // 订单管理权限
    canViewOrders: () => {
      return currentUser?.permissions?.includes('order:view') ?? false;
    },
    canUpdateOrder: () => {
      return currentUser?.permissions?.includes('order:update') ?? false;
    },
    canShipOrder: () => {
      return currentUser?.permissions?.includes('order:ship') ?? false;
    },

    // 营销管理权限
    canManageCoupons: () => {
      return currentUser?.permissions?.includes('coupon:manage') ?? false;
    },
    canManageDiscounts: () => {
      return currentUser?.permissions?.includes('discount:manage') ?? false;
    },

    // 用户管理权限
    canManageUsers: () => {
      return currentUser?.permissions?.includes('user:manage') ?? false;
    },

    // 系统管理权限
    canManageRoles: () => {
      return currentUser?.permissions?.includes('role:manage') ?? false;
    },
    canManageAccounts: () => {
      return currentUser?.permissions?.includes('account:manage') ?? false;
    },
    canViewLogs: () => {
      return currentUser?.permissions?.includes('log:view') ?? false;
    },
  };
};
