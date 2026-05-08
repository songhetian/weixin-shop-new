/**
 * 购物车状态管理
 */

import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import type { CartItem } from '@/types';
import { setStorage, getStorage, STORAGE_KEYS } from '@/utils/storage';

export const useCartStore = defineStore('cart', () => {
  // 状态
  const items = ref<CartItem[]>([]);

  // 计算属性
  const totalCount = computed(() => {
    return items.value.reduce((sum, item) => sum + item.quantity, 0);
  });

  const totalPrice = computed(() => {
    return items.value.reduce((sum, item) => {
      const price = item.sku?.price || item.product.price;
      return sum + price * item.quantity;
    }, 0);
  });

  /**
   * 初始化购物车（从本地存储恢复）
   */
  function init() {
    const savedItems = getStorage<CartItem[]>(STORAGE_KEYS.CART, []);
    items.value = savedItems;
  }

  /**
   * 保存到本地存储
   */
  function save() {
    setStorage(STORAGE_KEYS.CART, items.value);
  }

  /**
   * 添加商品到购物车
   */
  function addItem(item: CartItem) {
    const existingItem = items.value.find(
      (i) => i.productId === item.productId && i.skuId === item.skuId
    );

    if (existingItem) {
      existingItem.quantity += item.quantity;
    } else {
      items.value.push(item);
    }

    save();
  }

  /**
   * 更新商品数量
   */
  function updateQuantity(itemId: string, quantity: number) {
    const item = items.value.find((i) => i.id === itemId);
    if (item) {
      item.quantity = quantity;
      save();
    }
  }

  /**
   * 移除商品
   */
  function removeItem(itemId: string) {
    items.value = items.value.filter((i) => i.id !== itemId);
    save();
  }

  /**
   * 清空购物车
   */
  function clear() {
    items.value = [];
    save();
  }

  // 初始化
  init();

  return {
    // 状态
    items,
    // 计算属性
    totalCount,
    totalPrice,
    // 方法
    addItem,
    updateQuantity,
    removeItem,
    clear,
  };
});
