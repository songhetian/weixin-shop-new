/**
 * API 通用类型定义
 */

// 通用响应格式
export interface ApiResponse<T = any> {
  success: boolean;
  data: T;
  code?: number;
  message?: string;
  errorCode?: string;
  errorMessage?: string;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
  };
}

// 分页请求参数
export interface PaginationParams {
  page?: number;
  pageSize?: number;
}

// 分页响应数据
export interface PaginatedData<T> {
  data: T[];
  meta: {
    page: number;
    pageSize: number;
    total: number;
  };
}

// 错误响应
export interface ApiError {
  code: number;
  message: string;
  errors?: Array<{
    field: string;
    message: string;
  }>;
}
