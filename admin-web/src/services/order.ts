/**
 * 订单相关 API 服务
 */

import { request } from 'umi';
import type {
  Order,
  OrderQueryParams,
  ShipOrderRequest,
  ExpressCompany,
  ApiResponse,
  PaginatedData,
} from '@/types';

/**
 * 查询订单列表
 */
export async function queryOrders(
  params: OrderQueryParams,
): Promise<PaginatedData<Order>> {
  return request<ApiResponse<PaginatedData<Order>>>('/api/admin/orders', {
    method: 'GET',
    params,
  }).then((res: any) => res.data);
}

/**
 * 查询订单详情
 */
export async function queryOrder(id: string): Promise<Order> {
  return request<ApiResponse<Order>>(`/api/admin/orders/${id}`, {
    method: 'GET',
  }).then((res: any) => res.data);
}

/**
 * 订单发货
 */
export async function shipOrder(
  id: string,
  data: ShipOrderRequest,
): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/orders/${id}/ship`, {
    method: 'PATCH',
    data,
  }).then((res: any) => res.data);
}

/**
 * 导出订单
 */
export async function exportOrders(params: OrderQueryParams): Promise<Blob> {
  return request<Blob>('/api/admin/orders/export', {
    method: 'GET',
    params,
    responseType: 'blob',
  });
}

/**
 * 查询快递公司列表
 */
export async function queryExpressCompanies(): Promise<ExpressCompany[]> {
  return request<ApiResponse<ExpressCompany[]>>(
    '/api/admin/express-companies',
    {
      method: 'GET',
    },
  ).then((res: any) => res.data);
}

/**
 * 创建快递公司
 */
export async function createExpressCompany(
  data: Partial<ExpressCompany>,
): Promise<ExpressCompany> {
  return request<ApiResponse<ExpressCompany>>(
    '/api/admin/express-companies',
    {
      method: 'POST',
      data,
    },
  ).then((res: any) => res.data);
}

/**
 * 更新快递公司
 */
export async function updateExpressCompany(
  id: string,
  data: Partial<ExpressCompany>,
): Promise<ExpressCompany> {
  return request<ApiResponse<ExpressCompany>>(
    `/api/admin/express-companies/${id}`,
    {
      method: 'PATCH',
      data,
    },
  ).then((res: any) => res.data);
}

/**
 * 删除快递公司
 */
export async function deleteExpressCompany(id: string): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/express-companies/${id}`, {
    method: 'DELETE',
  }).then((res: any) => res.data);
}
