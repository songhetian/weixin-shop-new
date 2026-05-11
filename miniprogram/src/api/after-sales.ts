import request from '@/utils/request';

export function getAfterSalesList() {
  return request.get('/store/after-sales');
}

export function submitReturnLogistics(
  id: string,
  data: { returnTrackingNo: string; returnExpressId?: string },
) {
  return request.patch(`/store/after-sales/${id}/return-logistics`, data);
}
