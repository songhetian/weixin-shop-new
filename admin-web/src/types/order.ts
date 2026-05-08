/**
 * 订单相关类型定义
 */

import type { Product, ProductSku } from './product';
import type { Customer } from './user';

// 订单状态
export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipped'
  | 'completed'
  | 'cancelled';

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
  createdAt: string;
  updatedAt: string;
}

// 订单商品
export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  product?: Product;
  skuId?: string;
  sku?: ProductSku;
  name: string;
  thumbnail?: string;
  price: number;
  quantity: number;
  subtotal: number;
  createdAt: string;
}

// 支付信息
export interface Payment {
  id: string;
  orderId: string;
  paymentNo: string;
  method: string;
  amount: number;
  status: 'pending' | 'success' | 'failed';
  transactionId?: string;
  paidAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 物流信息
export interface Shipment {
  id: string;
  orderId: string;
  expressCompanyId: string;
  expressCompany?: ExpressCompany;
  trackingNo: string;
  status: 'pending' | 'in_transit' | 'delivered';
  trackingInfo?: any[];
  shippedAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt: string;
}

// 快递公司
export interface ExpressCompany {
  id: string;
  name: string;
  code: string;
  phone?: string;
  apiConfig?: any;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// 订单
export interface Order {
  id: string;
  orderNo: string;
  customerId: string;
  customer?: Customer;
  status: OrderStatus;
  totalAmount: number;
  discountAmount: number;
  shippingFee: number;
  finalAmount: number;
  addressId: string;
  address?: Address;
  remark?: string;
  paymentMethod?: string;
  paidAt?: string;
  shippedAt?: string;
  completedAt?: string;
  cancelledAt?: string;
  items?: OrderItem[];
  payment?: Payment;
  shipment?: Shipment;
  createdAt: string;
  updatedAt: string;
}

// 订单查询参数
export interface OrderQueryParams {
  page?: number;
  pageSize?: number;
  status?: OrderStatus;
  startDate?: string;
  endDate?: string;
  keyword?: string;
}

// 发货请求
export interface ShipOrderRequest {
  expressCompanyId: string;
  trackingNo: string;
}
