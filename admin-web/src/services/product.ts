/**
 * 商品相关 API 服务
 */

import { request } from 'umi';
import type {
  Product,
  Category,
  CreateProductRequest,
  UpdateProductRequest,
  ProductQueryParams,
  BatchUpdateStatusRequest,
  ApiResponse,
  PaginatedData,
} from '@/types';

/**
 * 查询商品列表
 */
export async function queryProducts(
  params: ProductQueryParams,
): Promise<PaginatedData<Product>> {
  return request<ApiResponse<PaginatedData<Product>>>('/api/admin/products', {
    method: 'GET',
    params,
  }).then((res: any) => res.data);
}

/**
 * 查询商品详情
 */
export async function queryProduct(id: string): Promise<Product> {
  return request<ApiResponse<Product>>(`/api/admin/products/${id}`, {
    method: 'GET',
  }).then((res: any) => res.data);
}

/**
 * 创建商品
 */
export async function createProduct(
  data: CreateProductRequest,
): Promise<Product> {
  return request<ApiResponse<Product>>('/api/admin/products', {
    method: 'POST',
    data,
  }).then((res: any) => res.data);
}

/**
 * 更新商品
 */
export async function updateProduct(
  id: string,
  data: UpdateProductRequest,
): Promise<Product> {
  return request<ApiResponse<Product>>(`/api/admin/products/${id}`, {
    method: 'PATCH',
    data,
  }).then((res: any) => res.data);
}

/**
 * 删除商品
 */
export async function deleteProduct(id: string): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/products/${id}`, {
    method: 'DELETE',
  }).then((res: any) => res.data);
}

/**
 * 批量更新商品状态
 */
export async function batchUpdateProductStatus(
  data: BatchUpdateStatusRequest,
): Promise<void> {
  return request<ApiResponse<void>>('/api/admin/products/batch/status', {
    method: 'PATCH',
    data,
  }).then((res: any) => res.data);
}

/**
 * 批量删除商品
 */
export async function batchDeleteProducts(ids: string[]): Promise<void> {
  return request<ApiResponse<void>>('/api/admin/products/batch/delete', {
    method: 'DELETE',
    data: { ids },
  }).then((res: any) => res.data);
}

/**
 * 查询商品分类列表
 */
export async function queryCategories(): Promise<Category[]> {
  return request<ApiResponse<Category[]>>('/api/admin/categories', {
    method: 'GET',
  }).then((res: any) => res.data);
}

/**
 * 创建商品分类
 */
export async function createCategory(
  data: Partial<Category>,
): Promise<Category> {
  return request<ApiResponse<Category>>('/api/admin/categories', {
    method: 'POST',
    data,
  }).then((res: any) => res.data);
}

/**
 * 更新商品分类
 */
export async function updateCategory(
  id: string,
  data: Partial<Category>,
): Promise<Category> {
  return request<ApiResponse<Category>>(`/api/admin/categories/${id}`, {
    method: 'PATCH',
    data,
  }).then((res: any) => res.data);
}

/**
 * 删除商品分类
 */
export async function deleteCategory(id: string): Promise<void> {
  return request<ApiResponse<void>>(`/api/admin/categories/${id}`, {
    method: 'DELETE',
  }).then((res: any) => res.data);
}
