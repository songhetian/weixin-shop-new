/**
 * 本地存储封装
 */

const STORAGE_PREFIX = 'wechat_mall_';

/**
 * 存储数据
 * @param key 键名
 * @param value 值
 */
export function setStorage<T>(key: string, value: T): void {
  try {
    const data = JSON.stringify(value);
    uni.setStorageSync(`${STORAGE_PREFIX}${key}`, data);
  } catch (error) {
    console.error('setStorage error:', error);
  }
}

/**
 * 获取数据
 * @param key 键名
 * @param defaultValue 默认值
 */
export function getStorage<T>(key: string, defaultValue?: T): T | undefined {
  try {
    const data = uni.getStorageSync(`${STORAGE_PREFIX}${key}`);
    if (data) {
      return JSON.parse(data) as T;
    }
    return defaultValue;
  } catch (error) {
    console.error('getStorage error:', error);
    return defaultValue;
  }
}

/**
 * 移除数据
 * @param key 键名
 */
export function removeStorage(key: string): void {
  try {
    uni.removeStorageSync(`${STORAGE_PREFIX}${key}`);
  } catch (error) {
    console.error('removeStorage error:', error);
  }
}

/**
 * 清空所有数据
 */
export function clearStorage(): void {
  try {
    uni.clearStorageSync();
  } catch (error) {
    console.error('clearStorage error:', error);
  }
}

/**
 * 获取所有键名
 */
export function getStorageKeys(): string[] {
  try {
    const info = uni.getStorageInfoSync();
    return info.keys.filter((key) => key.startsWith(STORAGE_PREFIX));
  } catch (error) {
    console.error('getStorageKeys error:', error);
    return [];
  }
}

// 常用存储键名
export const STORAGE_KEYS = {
  TOKEN: 'token',
  USER_INFO: 'userInfo',
  CART: 'cart',
  SEARCH_HISTORY: 'searchHistory',
  BROWSE_HISTORY: 'browseHistory',
} as const;
