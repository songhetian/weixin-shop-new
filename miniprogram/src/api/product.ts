/**
 * 商品相关 API
 */

import request from '@/utils/request';
import type { Product, ProductSku, PaginationParams, PaginationResponse } from '@/types';

// 商品列表查询参数
export interface ProductListParams extends PaginationParams {
  categoryId?: string;
  keyword?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: 'price' | 'sales' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
}

/**
 * 获取商品列表
 */
export function getProductList(params: ProductListParams) {
  return request.get<PaginationResponse<Product>>('/store/products', params);
}

/**
 * 获取商品详情
 */
export function getProductDetail(id: string) {
  return request.get<Product>(`/store/products/${id}`);
}

/**
 * 获取商品 SKU 列表
 */
export function getProductSkus(productId: string) {
  return request.get<ProductSku[]>(`/store/products/${productId}/skus`);
}

/**
 * 搜索商品
 */
export function searchProducts(keyword: string, params?: Partial<ProductListParams>) {
  return request.get<PaginationResponse<Product>>('/store/products/search', {
    keyword,
    ...params,
  });
}

/**
 * 获取推荐商品
 */
export function getRecommendProducts(limit = 10) {
  return request.get<Product[]>('/store/products/recommend', { limit });
}

/**
 * 获取热销商品
 */
export function getHotProducts(limit = 10) {
  return request.get<Product[]>('/store/products/hot', { limit });
}
