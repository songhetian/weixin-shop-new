/**
 * 通用类型定义
 */

// API 响应基础结构
export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data: T;
}

// 分页参数
export interface PaginationParams {
  page: number;
  pageSize: number;
}

// 分页响应
export interface PaginationResponse<T> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// 用户信息
export interface UserInfo {
  id: string;
  phone: string;
  name?: string;
  avatar?: string;
  isInternal: boolean;
  wechatOpenId?: string;
}

// 商品信息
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
  tags?: string[];
  visibility: 'all' | 'internal' | 'external';
  status: 'draft' | 'active' | 'inactive';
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
}

// 购物车项
export interface CartItem {
  id: string;
  productId: string;
  skuId?: string;
  product: Product;
  sku?: ProductSku;
  quantity: number;
}

// 订单信息
export interface Order {
  id: string;
  orderNo: string;
  customerId: string;
  status: 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled';
  totalAmount: number;
  discountAmount: number;
  shippingFee: number;
  finalAmount: number;
  addressId: string;
  remark?: string;
  paymentMethod?: string;
  paidAt?: string;
  shippedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 收货地址
export interface Address {
  id: string;
  customerId: string;
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
  isDefault: boolean;
}

// 优惠券
export interface Coupon {
  id: string;
  name: string;
  type: 'no_threshold' | 'full_reduction' | 'category' | 'product' | 'discount';
  value: number;
  threshold?: number;
  startAt: string;
  endAt: string;
}

// 用户优惠券
export interface CustomerCoupon {
  id: string;
  customerId: string;
  couponId: string;
  coupon: Coupon;
  status: 'unused' | 'used' | 'expired';
  usedAt?: string;
  expiredAt: string;
}
