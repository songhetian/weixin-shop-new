/**
 * 营销相关 API 服务
 */
import { request } from 'umi';
import type { Coupon, DiscountRule, ApiResponse } from '@/types';

// 优惠券
export async function queryCoupons(): Promise<Coupon[]> {
  return request<ApiResponse<Coupon[]>>('/api/admin/marketing/coupons').then((res: any) => res.data);
}

export async function createCoupon(data: Partial<Coupon>): Promise<Coupon> {
  return request<ApiResponse<Coupon>>('/api/admin/marketing/coupons', { method: 'POST', data }).then((res: any) => res.data);
}

// 折扣规则
export async function queryDiscountRules(): Promise<DiscountRule[]> {
  return request<ApiResponse<DiscountRule[]>>('/api/admin/marketing/discount-rules').then((res: any) => res.data);
}

export async function createDiscountRule(data: Partial<DiscountRule>): Promise<DiscountRule> {
  return request<ApiResponse<DiscountRule>>('/api/admin/marketing/discount-rules', { method: 'POST', data }).then((res: any) => res.data);
}

export async function deleteDiscountRule(id: string): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/marketing/discount-rules/${id}`, { method: 'DELETE' }).then((res: any) => res.data);
}
