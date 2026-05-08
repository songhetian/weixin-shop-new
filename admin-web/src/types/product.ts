/**
 * 商品相关类型定义
 */

// 商品分类
export interface Category {
  id: string;
  name: string;
  parentId?: string;
  parent?: Category;
  children?: Category[];
  icon?: string;
  sort: number;
  isVisible: boolean;
  createdAt: string;
  updatedAt: string;
}

// 商品 SKU
export interface ProductSku {
  id: string;
  productId: string;
  name: string;
  attributes: Record<string, string>;
  price: number;
  stock: number;
  sku: string;
  createdAt: string;
  updatedAt: string;
}

// 商品
export interface Product {
  id: string;
  name: string;
  description?: string;
  thumbnail?: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  stock: number;
  sales: number;
  categoryId: string;
  category?: Category;
  tags?: string[];
  visibility: 'all' | 'internal' | 'external';
  status: 'draft' | 'active' | 'inactive';
  stockAlert: number;
  limitPerOrder?: number;
  skus?: ProductSku[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string;
}

// 创建商品请求
export interface CreateProductRequest {
  name: string;
  description?: string;
  thumbnail?: string;
  images?: string[];
  price: number;
  originalPrice?: number;
  stock: number;
  categoryId: string;
  tags?: string[];
  visibility: 'all' | 'internal' | 'external';
  status: 'draft' | 'active' | 'inactive';
  stockAlert?: number;
  limitPerOrder?: number;
  skus?: Omit<ProductSku, 'id' | 'productId' | 'createdAt' | 'updatedAt'>[];
}

// 更新商品请求
export type UpdateProductRequest = Partial<CreateProductRequest>;

// 商品查询参数
export interface ProductQueryParams {
  page?: number;
  pageSize?: number;
  categoryId?: string;
  status?: 'draft' | 'active' | 'inactive';
  visibility?: 'all' | 'internal' | 'external';
  keyword?: string;
}

// 批量操作请求
export interface BatchOperationRequest {
  ids: string[];
}

// 批量更新状态请求
export interface BatchUpdateStatusRequest extends BatchOperationRequest {
  status: 'active' | 'inactive';
}
