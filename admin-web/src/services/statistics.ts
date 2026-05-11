import { request } from 'umi';

/** 获取仪表盘概览指标 */
export async function getOverview() {
  return request('/api/admin/statistics/overview');
}

/** 获取销售趋势图表数据 */
export async function getSalesTrend() {
  return request('/api/admin/statistics/sales-trend');
}

/** 获取品类销售分布 */
export async function getCategoryDistribution() {
  return request('/api/admin/statistics/category-dist');
}

/** 获取热销商品 TOP 10 */
export async function getTopProducts() {
  return request('/api/admin/statistics/top-products');
}

/** 获取订单状态分布 */
export async function getOrderStatusDistribution() {
  return request('/api/admin/statistics/order-status-dist');
}
