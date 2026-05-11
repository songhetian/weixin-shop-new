import { request } from 'umi';

/** 库存审计 GET /api/admin/inventory/audit/${productId} */
export async function auditInventory(productId: string) {
  return request<any>(`/api/admin/inventory/audit/${productId}`, {
    method: 'GET',
  });
}

/** 调整库存 POST /api/admin/inventory/adjust */
export async function adjustInventory(data: {
  productId: string;
  skuId?: string;
  quantity: number;
  reason: string;
  remark?: string;
}) {
  return request<any>('/api/admin/inventory/adjust', {
    method: 'POST',
    data,
  });
}

/** 物流拦截 POST /api/admin/logistics/shipments/${id}/intercept */
export async function interceptShipment(id: string, reason: string) {
  return request<any>(`/api/admin/logistics/shipments/${id}/intercept`, {
    method: 'POST',
    data: { reason },
  });
}

