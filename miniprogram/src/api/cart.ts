/**
 * 购物车相关 API
 */

import request from '@/utils/request';
import type { CartItem } from '@/types';

// 添加购物车参数
export interface AddCartParams {
  productId: string;
  skuId?: string;
  quantity: number;
}

// 更新购物车参数
export interface UpdateCartParams {
  quantity: number;
}

/**
 * 获取购物车列表
 */
export function getCartList() {
  return request.get<CartItem[]>('/store/cart');
}

/**
 * 添加商品到购物车
 */
export function addToCart(data: AddCartParams) {
  return request.post<CartItem>('/store/cart/add', data);
}

/**
 * 更新购物车商品数量
 */
export function updateCartItem(itemId: string, data: UpdateCartParams) {
  return request.put<CartItem>(`/store/cart/${itemId}`, data);
}

/**
 * 删除购物车商品
 */
export function removeCartItem(itemId: string) {
  return request.delete(`/store/cart/${itemId}`);
}

/**
 * 清空购物车
 */
export function clearCart() {
  return request.delete('/store/cart/clear');
}

/**
 * 批量删除购物车商品
 */
export function batchRemoveCartItems(itemIds: string[]) {
  return request.post('/store/cart/batch-remove', { itemIds });
}
