/**
 * 用户状态管理
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { UserInfo } from '@/types';
import { setStorage, getStorage, removeStorage, STORAGE_KEYS } from '@/utils/storage';

export const useUserStore = defineStore('user', () => {
  // 状态
  const token = ref<string>('');
  const userInfo = ref<UserInfo | null>(null);

  // 计算属性
  const isLoggedIn = computed(() => !!token.value);
  const isInternal = computed(() => userInfo.value?.isInternal || false);

  /**
   * 初始化用户信息（从本地存储恢复）
   */
  function init() {
    const savedToken = getStorage<string>(STORAGE_KEYS.TOKEN);
    const savedUserInfo = getStorage<UserInfo>(STORAGE_KEYS.USER_INFO);

    if (savedToken) {
      token.value = savedToken;
    }
    if (savedUserInfo) {
      userInfo.value = savedUserInfo;
    }
  }

  /**
   * 设置 Token
   */
  function setToken(newToken: string) {
    token.value = newToken;
    setStorage(STORAGE_KEYS.TOKEN, newToken);
    // 同步到 uni.storage（用于请求拦截器）
    uni.setStorageSync('token', newToken);
  }

  /**
   * 设置用户信息
   */
  function setUserInfo(info: UserInfo) {
    userInfo.value = info;
    setStorage(STORAGE_KEYS.USER_INFO, info);
    // 同步到 uni.storage
    uni.setStorageSync('userInfo', info);
  }

  /**
   * 登录
   */
  function login(newToken: string, info: UserInfo) {
    setToken(newToken);
    setUserInfo(info);
  }

  /**
   * 登出
   */
  function logout() {
    token.value = '';
    userInfo.value = null;
    removeStorage(STORAGE_KEYS.TOKEN);
    removeStorage(STORAGE_KEYS.USER_INFO);
    // 清除 uni.storage
    uni.removeStorageSync('token');
    uni.removeStorageSync('userInfo');
  }

  // 为兼容 request.ts 的调用
  function clearUserInfo() {
      logout();
  }

  /**
   * 更新用户信息
   */
  function updateUserInfo(info: Partial<UserInfo>) {
    if (userInfo.value) {
      userInfo.value = { ...userInfo.value, ...info };
      setStorage(STORAGE_KEYS.USER_INFO, userInfo.value);
      uni.setStorageSync('userInfo', userInfo.value);
    }
  }

  // 初始化
  init();

  return {
    // 状态
    token,
    userInfo,
    // 计算属性
    isLoggedIn,
    isInternal,
    // 方法
    setToken,
    setUserInfo,
    login,
    logout,
    clearUserInfo,
    updateUserInfo,
  };
});
