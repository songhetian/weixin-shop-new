import { request } from 'umi';

/** 获取操作日志列表 GET /api/admin/system/logs */
export async function queryOperationLogs(
  params: {
    // query
    /** 当前页码 */
    current?: number;
    /** 页数 */
    pageSize?: number;
    /** 管理员 ID */
    adminId?: string;
  },
  options?: { [key: string]: any },
) {
  const { current = 1, pageSize = 20, ...rest } = params;
  return request<any>('/api/admin/system/logs', {
    method: 'GET',
    params: {
      skip: (current - 1) * pageSize,
      take: pageSize,
      ...rest,
    },
    ...(options || {}),
  });
}
