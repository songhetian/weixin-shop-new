/**
 * 订单相关 API
 */

import request from '@/utils/request';
import type { Order, PaginationParams, PaginationResponse } from '@/types';

// 创建订单参数
export interface CreateOrderParams {
  addressId: string;
  items: Array<{
    productId: string;
    skuId?: string;
    quantity: number;
  }>;
  couponId?: string;
  remark?: string;
}

// 订单列表查询参数
export interface OrderListParams extends PaginationParams {
  status?: string;
}

/**
 * 创建订单
 */
export function createOrder(data: CreateOrderParams) {
  return request.post<Order>('/store/orders', data, {
    showLoading: true,
    loadingText: '创建订单中...',
  });
}

/**
 * 获取订单列表
 */
export function getOrderList(params: OrderListParams) {
  return request.get<PaginationResponse<Order>>('/store/orders', params);
}

/**
 * 获取订单详情
 */
export function getOrderDetail(id: string) {
  return request.get<Order>(`/store/orders/${id}`);
}

/**
 * 取消订单
 */
export function cancelOrder(id: string) {
  return request.post(`/store/orders/${id}/cancel`, {}, {
    showLoading: true,
    loadingText: '取消中...',
  });
}

/**
 * 确认收货
 */
export function confirmOrder(id: string) {
  return request.post(`/store/orders/${id}/confirm`, {}, {
    showLoading: true,
    loadingText: '确认中...',
  });
}

/**
 * 删除订单
 */
export function deleteOrder(id: string) {
  return request.delete(`/store/orders/${id}`);
}
